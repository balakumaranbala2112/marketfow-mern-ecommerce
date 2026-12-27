output "site_url" {
  description = "Public HTTPS URL for MarketFlow"
  value       = "https://${var.domain_name}"
}

output "s3_bucket_name" {
  description = "Private S3 bucket holding the Vite frontend build"
  value       = aws_s3_bucket.frontend.id
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for cache invalidation"
  value       = aws_cloudfront_distribution.main.id
}

output "ecr_repository_url" {
  description = "ECR repository URL for the Express API image"
  value       = aws_ecr_repository.api.repository_url
}

output "ecs_cluster_name" {
  description = "ECS cluster name"
  value       = aws_ecs_cluster.main.name
}

output "ecs_service_name" {
  description = "ECS service name"
  value       = aws_ecs_service.api.name
}

output "ecs_task_definition_family" {
  description = "ECS task definition family (for one-off seed:demo tasks)"
  value       = aws_ecs_task_definition.api.family
}

output "private_subnet_ids" {
  description = "Private subnet IDs for ECS tasks"
  value       = aws_subnet.private[*].id
}

output "ecs_security_group_id" {
  description = "Security group ID for ECS tasks"
  value       = aws_security_group.ecs_tasks.id
}

output "docdb_endpoint" {
  description = "DocumentDB cluster endpoint (non-secret)"
  value       = aws_docdb_cluster.main.endpoint
}

output "app_secrets_arn" {
  description = "Secrets Manager ARN for application secrets (populate values via AWS CLI/Console)"
  value       = aws_secretsmanager_secret.app.arn
}

output "github_actions_role_arn" {
  description = "IAM Role ARN for GitHub Actions OIDC"
  value       = length(aws_iam_role.github_actions) > 0 ? aws_iam_role.github_actions[0].arn : ""
}
