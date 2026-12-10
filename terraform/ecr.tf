locals {
  microservice_names = [
    "fairseat-gateway",
    "fairseat-identity",
    "fairseat-discovery",
    "fairseat-booking",
    "fairseat-queue",
    "fairseat-ticket",
    "fairseat-marketplace",
  ]
}

resource "aws_ecr_repository" "services" {
  for_each             = toset(local.microservice_names)
  name                 = "${local.name_prefix}/${each.key}"
  image_tag_mutability = "MUTABLE"
  force_delete         = var.environment != "prod"

  image_scanning_configuration {
    scan_on_push = true
  }

  tags = {
    Name    = "${local.name_prefix}-${each.key}-ecr"
    Service = each.key
  }
}

resource "aws_ecr_lifecycle_policy" "services" {
  for_each   = aws_ecr_repository.services
  repository = each.value.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Keep last 10 images"
        selection = {
          tagStatus   = "any"
          countType   = "imageCountMoreThan"
          countNumber = 10
        }
        action = {
          type = "expire"
        }
      }
    ]
  })
}
