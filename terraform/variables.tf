variable "project_name" {
  description = "Project prefix for all AWS resources"
  type        = string
  default     = "fairseat"
}

variable "environment" {
  description = "Deployment environment (e.g., dev, staging, prod)"
  type        = string
  default     = "prod"
}

variable "aws_region" {
  description = "AWS region to deploy infrastructure into"
  type        = string
  default     = "eu-west-1"
}

variable "vpc_cidr" {
  description = "CIDR block for the FairSeat VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "Two availability zones for high availability"
  type        = list(string)
  default     = ["eu-west-1a", "eu-west-1b"]
}

# ─── Database (RDS PostgreSQL) ────────────────────────────────────────────────

variable "db_engine_version" {
  description = "RDS PostgreSQL engine version (major version '16' lets AWS pick the latest 16.x)"
  type        = string
  default     = "16"
}

variable "db_instance_class" {
  description = "RDS instance class for PostgreSQL"
  type        = string
  default     = "db.t4g.micro"
}

variable "db_allocated_storage" {
  description = "Initial RDS storage in GB"
  type        = number
  default     = 20
}

variable "db_backup_retention_period" {
  description = "RDS automated backup retention in days (0-1 for Free Tier)"
  type        = number
  default     = 1
}

variable "db_multi_az" {
  description = "Enable RDS Multi-AZ deployment (requires non-Free-Tier plan)"
  type        = bool
  default     = false
}

variable "db_master_username" {
  description = "Master username for RDS PostgreSQL"
  type        = string
  default     = "fairseat_admin"
}

# ─── Cache & Distributed Locks (ElastiCache Redis) ────────────────────────────

variable "redis_node_type" {
  description = "ElastiCache node type for Redis"
  type        = string
  default     = "cache.t4g.micro"
}

# ─── Event Streaming (Kafka on ECS Fargate or Amazon MSK) ─────────────────────

variable "use_msk" {
  description = "Use Amazon MSK instead of self-managed Kafka on ECS Fargate (requires paid AWS subscription)"
  type        = bool
  default     = false
}

variable "kafka_image" {
  description = "Container image for Kafka (KRaft mode) on ECS Fargate when use_msk is false"
  type        = string
  default     = "apache/kafka:3.7.0"
}

variable "msk_instance_type" {
  description = "EC2 instance type for Amazon MSK brokers"
  type        = string
  default     = "kafka.t3.small"
}

variable "msk_kafka_version" {
  description = "Apache Kafka version on Amazon MSK"
  type        = string
  default     = "3.6.0"
}

variable "msk_ebs_volume_size" {
  description = "EBS volume size per MSK broker in GB"
  type        = number
  default     = 20
}

# ─── Compute (ECS Fargate) ────────────────────────────────────────────────────

variable "image_tag" {
  description = "Docker image tag deployed to ECS services"
  type        = string
  default     = "latest"
}

variable "keycloak_image" {
  description = "Container image for Keycloak OIDC server"
  type        = string
  default     = "quay.io/keycloak/keycloak:24.0"
}

variable "desired_count" {
  description = "Default desired task count per microservice"
  type        = number
  default     = 1
}

variable "log_retention_days" {
  description = "CloudWatch log retention in days"
  type        = number
  default     = 14
}
