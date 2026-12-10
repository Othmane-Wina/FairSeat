output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer (API Gateway URL)"
  value       = "http://${aws_lb.main.dns_name}"
}

output "ecr_repository_urls" {
  description = "ECR repository URLs for pushing FairSeat microservice Docker images"
  value       = { for k, v in aws_ecr_repository.services : k => v.repository_url }
}

output "rds_endpoints" {
  description = "Dedicated RDS PostgreSQL endpoint per microservice"
  value       = { for k, v in aws_db_instance.service_dbs : k => v.endpoint }
}

output "redis_endpoint" {
  description = "ElastiCache Redis primary endpoint"
  value       = aws_elasticache_replication_group.redis.primary_endpoint_address
}

output "kafka_bootstrap_brokers" {
  description = "Kafka bootstrap brokers (ECS Cloud Map endpoint or MSK)"
  value       = var.use_msk ? aws_msk_cluster.kafka[0].bootstrap_brokers : "kafka.fairseat.local:9092"
}

output "cloud_map_namespace" {
  description = "Private DNS namespace for inter-service communication"
  value       = aws_service_discovery_private_dns_namespace.fairseat.name
}

output "db_credentials_secret_arns" {
  description = "Secrets Manager ARNs containing per-service PostgreSQL credentials"
  value       = { for k, v in aws_secretsmanager_secret.db_credentials : k => v.arn }
}

output "keycloak_admin_secret_arn" {
  description = "Secrets Manager ARN containing Keycloak admin credentials"
  value       = aws_secretsmanager_secret.keycloak_admin.arn
}
