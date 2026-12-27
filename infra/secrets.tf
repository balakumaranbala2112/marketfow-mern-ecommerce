resource "random_password" "docdb_master" {
  length  = 24
  special = false
}

resource "random_password" "origin_verify" {
  length  = 32
  special = false
}

resource "random_password" "jwt_secret" {
  length  = 48
  special = false
}

# Application secrets injected into ECS Fargate tasks via Secrets Manager.
# Update optional third-party keys (Razorpay, Cloudinary, SMTP) in Secrets Manager after apply.
resource "aws_secretsmanager_secret" "app" {
  name                    = "${var.project_name}-${var.environment}-app-secrets"
  recovery_window_in_days = 7
}

resource "aws_secretsmanager_secret_version" "app" {
  secret_id = aws_secretsmanager_secret.app.id
  secret_string = jsonencode({
    MONGO_URI               = "mongodb://mfadmin:${random_password.docdb_master.result}@${aws_docdb_cluster.main.endpoint}:27017/marketflow?tls=true&replicaSet=rs0&readPreference=secondaryPreferred&retryWrites=false"
    JWT_ACCESS_SECRET       = random_password.jwt_secret.result
    RAZORPAY_KEY_ID         = ""
    RAZORPAY_KEY_SECRET     = ""
    RAZORPAY_WEBHOOK_SECRET = ""
    CLOUDINARY_CLOUD_NAME   = ""
    CLOUDINARY_API_KEY      = ""
    CLOUDINARY_API_SECRET   = ""
    EMAIL_USER              = ""
    EMAIL_PASS              = ""
  })

  lifecycle {
    ignore_changes = [secret_string]
  }
}
