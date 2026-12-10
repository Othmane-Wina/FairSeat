# ─── ECS Cluster & Cloud Map Private Service Discovery ────────────────────────

resource "aws_ecs_cluster" "main" {
  name = "${local.name_prefix}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_service_discovery_private_dns_namespace" "fairseat" {
  name        = "fairseat.local"
  description = "Private DNS namespace for FairSeat microservices"
  vpc         = aws_vpc.main.id
}

# ─── IAM Roles for ECS Task Execution ─────────────────────────────────────────

resource "aws_iam_role" "ecs_task_execution" {
  name = "${local.name_prefix}-ecs-exec-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_task_execution_default" {
  role       = aws_iam_role.ecs_task_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

resource "aws_iam_role_policy" "ecs_secrets_access" {
  name = "${local.name_prefix}-ecs-secrets-access"
  role = aws_iam_role.ecs_task_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "secretsmanager:GetSecretValue"
        ]
        Resource = concat(
          [aws_secretsmanager_secret.keycloak_admin.arn],
          [for s in aws_secretsmanager_secret.db_credentials : s.arn]
        )
      }
    ]
  })
}

resource "aws_iam_role" "ecs_task" {
  name = "${local.name_prefix}-ecs-task-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "ecs-tasks.amazonaws.com"
        }
      }
    ]
  })
}

# ─── Application Load Balancer (Public Entrypoint -> fairseat-gateway:8090) ────

resource "aws_lb" "main" {
  name               = "${local.name_prefix}-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets            = aws_subnet.public[*].id

  tags = {
    Name = "${local.name_prefix}-alb"
  }
}

resource "aws_lb_target_group" "gateway" {
  name        = "${local.name_prefix}-gateway-tg"
  port        = 8090
  protocol    = "HTTP"
  vpc_id      = aws_vpc.main.id
  target_type = "ip"

  health_check {
    path                = "/actuator/health"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
    matcher             = "200"
  }
}

resource "aws_lb_listener" "http" {
  load_balancer_arn = aws_lb.main.arn
  port              = 80
  protocol          = "HTTP"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.gateway.arn
  }
}

# ─── Keycloak Service (OIDC / Auth Server on port 8080) ───────────────────────

resource "aws_cloudwatch_log_group" "keycloak" {
  name              = "/ecs/${local.name_prefix}/keycloak"
  retention_in_days = var.log_retention_days
}

resource "aws_service_discovery_service" "keycloak" {
  name = "keycloak"

  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.fairseat.id
    dns_records {
      ttl  = 10
      type = "A"
    }
    routing_policy = "MULTIVALUE"
  }
}

resource "aws_ecs_task_definition" "keycloak" {
  family                   = "${local.name_prefix}-keycloak"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "keycloak"
      image     = var.keycloak_image
      essential = true
      command   = ["start-dev"]
      portMappings = [
        {
          containerPort = 8080
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "KC_DB", value = "postgres" },
        { name = "KC_DB_URL", value = "jdbc:postgresql://${aws_db_instance.service_dbs["keycloak"].endpoint}/${local.service_databases["keycloak"]}" },
        { name = "KC_HOSTNAME_STRICT", value = "false" }
      ]
      secrets = [
        { name = "KC_DB_USERNAME", valueFrom = "${aws_secretsmanager_secret.db_credentials["keycloak"].arn}:username::" },
        { name = "KC_DB_PASSWORD", valueFrom = "${aws_secretsmanager_secret.db_credentials["keycloak"].arn}:password::" },
        { name = "KEYCLOAK_ADMIN", valueFrom = "${aws_secretsmanager_secret.keycloak_admin.arn}:username::" },
        { name = "KEYCLOAK_ADMIN_PASSWORD", valueFrom = "${aws_secretsmanager_secret.keycloak_admin.arn}:password::" }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.keycloak.name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "keycloak" {
  name            = "keycloak"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.keycloak.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.private_app[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  service_registries {
    registry_arn = aws_service_discovery_service.keycloak.arn
  }
}

# ─── Kafka Service on ECS Fargate (KRaft mode, when var.use_msk = false) ──────

resource "aws_cloudwatch_log_group" "kafka" {
  count             = var.use_msk ? 0 : 1
  name              = "/ecs/${local.name_prefix}/kafka"
  retention_in_days = var.log_retention_days
}

resource "aws_service_discovery_service" "kafka" {
  count = var.use_msk ? 0 : 1
  name  = "kafka"

  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.fairseat.id
    dns_records {
      ttl  = 10
      type = "A"
    }
    routing_policy = "MULTIVALUE"
  }
}

resource "aws_ecs_task_definition" "kafka" {
  count                    = var.use_msk ? 0 : 1
  family                   = "${local.name_prefix}-kafka"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "kafka"
      image     = var.kafka_image
      essential = true
      portMappings = [
        {
          containerPort = 9092
          protocol      = "tcp"
        }
      ]
      environment = [
        { name = "KAFKA_NODE_ID", value = "1" },
        { name = "KAFKA_PROCESS_ROLES", value = "broker,controller" },
        { name = "KAFKA_LISTENERS", value = "PLAINTEXT://:9092,CONTROLLER://:9093" },
        { name = "KAFKA_ADVERTISED_LISTENERS", value = "PLAINTEXT://kafka.fairseat.local:9092" },
        { name = "KAFKA_CONTROLLER_LISTENER_NAMES", value = "CONTROLLER" },
        { name = "KAFKA_LISTENER_SECURITY_PROTOCOL_MAP", value = "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT" },
        { name = "KAFKA_CONTROLLER_QUORUM_VOTERS", value = "1@localhost:9093" },
        { name = "KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR", value = "1" },
        { name = "KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR", value = "1" },
        { name = "KAFKA_TRANSACTION_STATE_LOG_MIN_ISR", value = "1" },
        { name = "CLUSTER_ID", value = "MkU3OEVBNTcwNTJENDM2Qk" }
      ]
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.kafka[0].name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "kafka" {
  count           = var.use_msk ? 0 : 1
  name            = "kafka"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.kafka[0].arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.private_app[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  service_registries {
    registry_arn = aws_service_discovery_service.kafka[0].arn
  }
}

# ─── Microservices Catalog & Dynamic ECS Definitions ──────────────────────────

locals {
  kafka_bootstrap_servers = var.use_msk ? aws_msk_cluster.kafka[0].bootstrap_brokers : "kafka.fairseat.local:9092"

  services = {
    fairseat-gateway = {
      port   = 8090
      cpu    = "512"
      memory = "1024"
      db     = null
      redis  = true
      kafka  = false
      extra_env = [
        { name = "IDENTITY_SERVICE_URL", value = "http://fairseat-identity.fairseat.local:8081" },
        { name = "DISCOVERY_SERVICE_URL", value = "http://fairseat-discovery.fairseat.local:8082" },
        { name = "BOOKING_SERVICE_URL", value = "http://fairseat-booking.fairseat.local:8083" },
        { name = "QUEUE_SERVICE_URL", value = "http://fairseat-queue.fairseat.local:8084" },
        { name = "TICKET_SERVICE_URL", value = "http://fairseat-ticket.fairseat.local:8085" },
        { name = "MARKETPLACE_SERVICE_URL", value = "http://fairseat-marketplace.fairseat.local:8086" },
        { name = "KEYCLOAK_URI", value = "http://keycloak.fairseat.local:8080" }
      ]
    }
    fairseat-identity = {
      port      = 8081
      cpu       = "512"
      memory    = "1024"
      db        = "identity_db"
      redis     = true
      kafka     = false
      extra_env = [{ name = "KEYCLOAK_URI", value = "http://keycloak.fairseat.local:8080" }]
    }
    fairseat-discovery = {
      port      = 8082
      cpu       = "512"
      memory    = "1024"
      db        = "discovery_db"
      redis     = true
      kafka     = false
      extra_env = []
    }
    fairseat-booking = {
      port      = 8083
      cpu       = "512"
      memory    = "1024"
      db        = "booking_db"
      redis     = true
      kafka     = true
      extra_env = []
    }
    fairseat-queue = {
      port      = 8084
      cpu       = "512"
      memory    = "1024"
      db        = null
      redis     = true
      kafka     = true
      extra_env = []
    }
    fairseat-ticket = {
      port      = 8085
      cpu       = "512"
      memory    = "1024"
      db        = "ticket_db"
      redis     = true
      kafka     = true
      extra_env = []
    }
    fairseat-marketplace = {
      port      = 8086
      cpu       = "512"
      memory    = "1024"
      db        = "marketplace_db"
      redis     = false
      kafka     = true
      extra_env = []
    }
  }
}

resource "aws_cloudwatch_log_group" "services" {
  for_each          = local.services
  name              = "/ecs/${local.name_prefix}/${each.key}"
  retention_in_days = var.log_retention_days
}

resource "aws_service_discovery_service" "services" {
  for_each = local.services
  name     = each.key

  dns_config {
    namespace_id = aws_service_discovery_private_dns_namespace.fairseat.id
    dns_records {
      ttl  = 10
      type = "A"
    }
    routing_policy = "MULTIVALUE"
  }
}

resource "aws_ecs_task_definition" "services" {
  for_each                 = local.services
  family                   = "${local.name_prefix}-${each.key}"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = each.value.cpu
  memory                   = each.value.memory
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = each.key
      image     = "${aws_ecr_repository.services[each.key].repository_url}:${var.image_tag}"
      essential = true
      portMappings = [
        {
          containerPort = each.value.port
          protocol      = "tcp"
        }
      ]
      environment = concat(
        [
          { name = "SERVER_PORT", value = tostring(each.value.port) },
          { name = "SPRING_THREADS_VIRTUAL_ENABLED", value = "true" }
        ],
        each.value.db != null ? [
          { name = "SPRING_DATASOURCE_URL", value = "jdbc:postgresql://${aws_db_instance.service_dbs[each.key].endpoint}/${each.value.db}" }
        ] : [],
        each.value.redis ? [
          { name = "REDIS_HOST", value = aws_elasticache_replication_group.redis.primary_endpoint_address },
          { name = "REDIS_PORT", value = "6379" },
          { name = "SPRING_DATA_REDIS_HOST", value = aws_elasticache_replication_group.redis.primary_endpoint_address },
          { name = "SPRING_DATA_REDIS_PORT", value = "6379" }
        ] : [],
        each.value.kafka ? [
          { name = "SPRING_KAFKA_BOOTSTRAP_SERVERS", value = local.kafka_bootstrap_servers }
        ] : [],
        each.value.extra_env
      )
      secrets = concat(
        each.value.db != null ? [
          { name = "SPRING_DATASOURCE_USERNAME", valueFrom = "${aws_secretsmanager_secret.db_credentials[each.key].arn}:username::" },
          { name = "SPRING_DATASOURCE_PASSWORD", valueFrom = "${aws_secretsmanager_secret.db_credentials[each.key].arn}:password::" }
        ] : [],
        each.key == "fairseat-identity" ? [
          { name = "KEYCLOAK_ADMIN_USERNAME", valueFrom = "${aws_secretsmanager_secret.keycloak_admin.arn}:username::" },
          { name = "KEYCLOAK_ADMIN_PASSWORD", valueFrom = "${aws_secretsmanager_secret.keycloak_admin.arn}:password::" }
        ] : []
      )
      logConfiguration = {
        logDriver = "awslogs"
        options = {
          awslogs-group         = aws_cloudwatch_log_group.services[each.key].name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "ecs"
        }
      }
    }
  ])
}

resource "aws_ecs_service" "services" {
  for_each        = local.services
  name            = each.key
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.services[each.key].arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = aws_subnet.private_app[*].id
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = false
  }

  service_registries {
    registry_arn = aws_service_discovery_service.services[each.key].arn
  }

  dynamic "load_balancer" {
    for_each = each.key == "fairseat-gateway" ? [1] : []
    content {
      target_group_arn = aws_lb_target_group.gateway.arn
      container_name   = "fairseat-gateway"
      container_port   = 8090
    }
  }
}
