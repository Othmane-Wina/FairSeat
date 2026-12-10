locals {
  service_databases = {
    fairseat-identity    = "identity_db"
    fairseat-discovery   = "discovery_db"
    fairseat-booking     = "booking_db"
    fairseat-ticket      = "ticket_db"
    fairseat-marketplace = "marketplace_db"
    keycloak             = "keycloak_db"
  }
}

# ─── Secrets Manager (Per-Service DB & Keycloak Credentials) ──────────────────

resource "random_password" "db" {
  for_each         = local.service_databases
  length           = 24
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "random_password" "keycloak_admin" {
  length  = 24
  special = false
}

resource "aws_secretsmanager_secret" "db_credentials" {
  for_each                = local.service_databases
  name                    = "${local.name_prefix}/${each.key}-db-credentials"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "db_credentials" {
  for_each  = local.service_databases
  secret_id = aws_secretsmanager_secret.db_credentials[each.key].id
  secret_string = jsonencode({
    username = var.db_master_username
    password = random_password.db[each.key].result
  })
}

resource "aws_secretsmanager_secret" "keycloak_admin" {
  name                    = "${local.name_prefix}/keycloak-admin"
  recovery_window_in_days = 0
}

resource "aws_secretsmanager_secret_version" "keycloak_admin" {
  secret_id = aws_secretsmanager_secret.keycloak_admin.id
  secret_string = jsonencode({
    username = "admin"
    password = random_password.keycloak_admin.result
  })
}

# ─── RDS PostgreSQL 16 (Dedicated Instance Per Microservice) ──────────────────

resource "aws_db_subnet_group" "main" {
  name       = "${local.name_prefix}-db-subnet-group"
  subnet_ids = aws_subnet.private_data[*].id

  tags = {
    Name = "${local.name_prefix}-db-subnet-group"
  }
}

resource "aws_db_instance" "service_dbs" {
  for_each                = local.service_databases
  identifier              = "${local.name_prefix}-${each.key}-db"
  engine                  = "postgres"
  engine_version          = var.db_engine_version
  instance_class          = var.db_instance_class
  allocated_storage       = var.db_allocated_storage
  storage_type            = "gp3"
  storage_encrypted       = true
  db_name                 = each.value
  username                = var.db_master_username
  password                = random_password.db[each.key].result
  db_subnet_group_name    = aws_db_subnet_group.main.name
  vpc_security_group_ids  = [aws_security_group.rds.id]
  multi_az                = var.db_multi_az
  publicly_accessible     = false
  skip_final_snapshot     = var.environment != "prod"
  backup_retention_period = var.db_backup_retention_period

  tags = {
    Name    = "${local.name_prefix}-${each.key}-db"
    Service = each.key
  }
}

# ─── ElastiCache Redis 7 (Queue Sorted Sets, OTPs, Redisson Locks) ─────────────

resource "aws_elasticache_subnet_group" "main" {
  name       = "${local.name_prefix}-redis-subnet-group"
  subnet_ids = aws_subnet.private_data[*].id
}

resource "aws_elasticache_replication_group" "redis" {
  replication_group_id       = "${local.name_prefix}-redis"
  description                = "FairSeat Redis cluster for queue, locks, and caching"
  node_type                  = var.redis_node_type
  num_cache_clusters         = 1
  port                       = 6379
  engine                     = "redis"
  engine_version             = "7.1"
  subnet_group_name          = aws_elasticache_subnet_group.main.name
  security_group_ids         = [aws_security_group.redis.id]
  at_rest_encryption_enabled = true
  transit_encryption_enabled = false

  tags = {
    Name = "${local.name_prefix}-redis"
  }
}

# ─── Amazon MSK (Optional: enabled only when var.use_msk = true) ─────────────

resource "aws_msk_cluster" "kafka" {
  count                  = var.use_msk ? 1 : 0
  cluster_name           = "${local.name_prefix}-msk"
  kafka_version          = var.msk_kafka_version
  number_of_broker_nodes = 2

  broker_node_group_info {
    instance_type   = var.msk_instance_type
    client_subnets  = aws_subnet.private_data[*].id
    security_groups = [aws_security_group.msk.id]

    storage_info {
      ebs_storage_info {
        volume_size = var.msk_ebs_volume_size
      }
    }
  }

  encryption_info {
    encryption_in_transit {
      client_broker = "TLS_PLAINTEXT"
      in_cluster    = true
    }
  }

  tags = {
    Name = "${local.name_prefix}-msk"
  }
}
