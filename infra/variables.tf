variable "aws_region" {
  description = "Primary AWS region"
  type        = string
  default     = "ap-south-1"
}

variable "project_name" {
  description = "Project prefix for AWS resources"
  type        = string
  default     = "marketflow"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "production"
}

variable "domain_name" {
  description = "Primary application domain (e.g. shop.example.com)"
  type        = string
}

variable "route53_zone_id" {
  description = "Existing Route 53 hosted zone ID for domain_name"
  type        = string
}

variable "vpc_cidr" {
  description = "VPC CIDR block"
  type        = string
  default     = "10.20.0.0/16"
}

variable "ecs_desired_count" {
  description = "Number of ECS Fargate tasks"
  type        = number
  default     = 2
}

variable "ecs_cpu" {
  description = "Fargate task CPU units"
  type        = number
  default     = 512
}

variable "ecs_memory" {
  description = "Fargate task memory (MiB)"
  type        = number
  default     = 1024
}

variable "docdb_instance_class" {
  description = "DocumentDB instance class"
  type        = string
  default     = "db.t3.medium"
}

variable "docdb_instance_count" {
  description = "Number of DocumentDB instances (across 2 AZs)"
  type        = number
  default     = 2
}

variable "github_repo" {
  description = "GitHub repository in owner/repo format for OIDC trust policy"
  type        = string
  default     = ""
}
