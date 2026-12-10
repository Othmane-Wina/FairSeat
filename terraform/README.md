# FairSeat AWS Terraform Infrastructure

This directory provisions the AWS cloud infrastructure for **FairSeat** using Terraform (`>= 1.6`, AWS Provider `~> 5.0`).

## Architecture Overview

- **Networking (`vpc.tf`, `security.tf`)**:
  - VPC with 2 Availability Zones, public subnets (ALB + NAT Gateway), private app subnets (ECS Fargate), and private data subnets (RDS, ElastiCache, MSK).
  - Least-privilege Security Groups isolating data stores from the public internet.
- **Data & Messaging (`data.tf`)**:
  - **RDS PostgreSQL 16 (Database-per-Service)** (encrypted, Multi-AZ in `prod`): dedicated RDS instance per service (`fairseat-identity` -> `identity_db`, `fairseat-discovery` -> `discovery_db`, `fairseat-booking` -> `booking_db`, `fairseat-ticket` -> `ticket_db`, `fairseat-marketplace` -> `marketplace_db`, `keycloak` -> `keycloak_db`).
  - **ElastiCache Redis 7** for the virtual queue, distributed Redisson locks, and OTP storage.
  - **Amazon MSK (Kafka)** for asynchronous event streaming between Booking, Queue, Ticket, and Marketplace services.
  - **AWS Secrets Manager** for database and Keycloak admin credentials.
- **Compute & Routing (`ecr.tf`, `ecs.tf`)**:
  - **Amazon ECR** repositories for all 7 Spring Boot microservices with image scanning and lifecycle policies.
  - **Amazon ECS Fargate** cluster running all 7 microservices (with `SPRING_THREADS_VIRTUAL_ENABLED=true` for Java 21 virtual threads) + **Keycloak**.
  - **AWS Cloud Map** (`fairseat.local`) private DNS service discovery.
  - **Application Load Balancer (ALB)** exposing `fairseat-gateway` on port `80` (health check on `/actuator/health`).

## Usage

1. Copy the example variables file and customize as needed:
   ```bash
   cp terraform.tfvars.example terraform.tfvars
   ```

2. Initialize and apply Terraform:
   ```bash
   terraform init
   terraform plan
   terraform apply
   ```

3. Build and push each microservice image (using a Java 21 base image) to the ECR URLs printed in `terraform output ecr_repository_urls`.

4. Point `fairseat-frontend/src/services/api/axios.ts` to the `alb_dns_name` output.
