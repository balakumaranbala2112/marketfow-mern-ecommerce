# MarketFlow AWS Deployment Guide (`ap-south-1`)

Production architecture on AWS (`ap-south-1`):
- **Frontend**: Vite static build in a private **S3** bucket, served by **CloudFront** (Origin Access Control + CloudFront Function for SPA routing).
- **API**: Multi-stage non-root Docker image in **ECR**, running on **ECS Fargate** in private subnets across 2 Availability Zones behind an **ALB**.
- **Database**: **Amazon DocumentDB 5.0** in private subnets with TLS (`global-bundle.pem`) and `retryWrites=false`.
- **Routing & Security**: Single domain via **Route 53**, **ACM** certificates (`ap-south-1` for ALB, `us-east-1` for CloudFront), **Secrets Manager**, **CloudWatch Logs**, and **GitHub Actions OIDC** (no stored AWS keys).

---

## 1. Architecture & Design Notes

- **DocumentDB compatibility**: All Mongoose indexes (single, compound, unique, sparse) and aggregations (`$match`, `$group`, `$avg`, `$sum`, `$regex`) are compatible with DocumentDB 5.0. Connections enforce `MONGO_TLS_CA_FILE=/app/certs/global-bundle.pem` and `MONGO_RETRY_WRITES=false`.
- **Proxy (`trust proxy`)**: `TRUST_PROXY_HOPS=2` in production trusts **CloudFront + ALB** (2 hops) so `req.ip` and `express-rate-limit` evaluate the real client IP.
- **Multi-task trade-off**:
  - `cleanupExpiredOnlineOrders()` atomically claims each expired order in MongoDB/DocumentDB (`findOneAndUpdate`), so running multiple ECS tasks is safe.
  - `express-rate-limit` uses **in-memory** storage per ECS task (`N` tasks = `N * max` effective requests per window). Add a shared ElastiCache Redis store (`rate-limit-redis`) if strict global counting across tasks is required.
- **ALB origin lock**: The ALB listens on HTTPS (`443`) only, restricts ingress to the AWS CloudFront managed prefix list, and drops requests missing the `X-Origin-Verify` header injected by CloudFront.

---

## 2. Provision Infrastructure with Terraform

```bash
cd infra
terraform init
terraform plan \
  -var="domain_name=shop.example.com" \
  -var="route53_zone_id=Z1234567890ABC" \
  -var="github_repo=your-org/marketfow-mern-ecommerce"
terraform apply \
  -var="domain_name=shop.example.com" \
  -var="route53_zone_id=Z1234567890ABC" \
  -var="github_repo=your-org/marketfow-mern-ecommerce"
```

Capture the non-secret Terraform outputs:

```bash
terraform output
```

---

## 3. Populate Secrets Manager

Terraform generates `MONGO_URI` and `JWT_ACCESS_SECRET` automatically. Update optional third-party keys (Razorpay, Cloudinary, SMTP) in AWS Secrets Manager without storing secrets in code or Terraform outputs:

```bash
aws secretsmanager get-secret-value \
  --region ap-south-1 \
  --secret-id marketflow-production-app-secrets \
  --query SecretString --output text > /tmp/app-secrets.json

# Edit /tmp/app-secrets.json with RAZORPAY_*, CLOUDINARY_*, EMAIL_* values, then push:
aws secretsmanager put-secret-value \
  --region ap-south-1 \
  --secret-id marketflow-production-app-secrets \
  --secret-string file:///tmp/app-secrets.json

rm -f /tmp/app-secrets.json
```

---

## 4. Initial Build & Deploy (Manual or via GitHub OIDC)

### Option A: GitHub Actions (OIDC)
Set these repository **Variables** (not secrets) in GitHub (`Settings -> Secrets and variables -> Actions -> Variables`):
- `AWS_DEPLOY_ROLE_ARN`: `github_actions_role_arn` from `terraform output`
- `S3_FRONTEND_BUCKET`: `s3_bucket_name` from `terraform output`
- `CLOUDFRONT_DISTRIBUTION_ID`: `cloudfront_distribution_id` from `terraform output`

Pushing to `main` (or triggering **Deploy MarketFlow to AWS**) builds & pushes the Docker image to ECR, updates the ECS Fargate service, builds the Vite client, syncs to S3, and invalidates CloudFront.

### Option B: Manual CLI Deploy

```bash
ECR_URL=$(terraform -chdir=infra output -raw ecr_repository_url)
S3_BUCKET=$(terraform -chdir=infra output -raw s3_bucket_name)
CF_ID=$(terraform -chdir=infra output -raw cloudfront_distribution_id)

aws ecr get-login-password --region ap-south-1 | \
  docker login --username AWS --password-stdin "$ECR_URL"

docker build -t "$ECR_URL:latest" ./server
docker push "$ECR_URL:latest"

aws ecs update-service \
  --region ap-south-1 \
  --cluster marketflow-cluster \
  --service marketflow-api-service \
  --force-new-deployment

npm ci --prefix client
npm run build --prefix client
aws s3 sync client/dist "s3://$S3_BUCKET" --delete
aws cloudfront create-invalidation --distribution-id "$CF_ID" --paths "/*"
```

---

## 5. Seed Demo Accounts (One-Off ECS Task)

Run `npm run seed:demo` inside the private VPC using a one-off ECS Fargate task:

```bash
SUBNETS=$(terraform -chdir=infra output -json private_subnet_ids | jq -r 'join(",")')
SG_ID=$(terraform -chdir=infra output -raw ecs_security_group_id)

aws ecs run-task \
  --region ap-south-1 \
  --cluster marketflow-cluster \
  --launch-type FARGATE \
  --task-definition marketflow-api \
  --network-configuration "awsvpcConfiguration={subnets=[$SUBNETS],securityGroups=[$SG_ID],assignPublicIp=DISABLED}" \
  --overrides '{"containerOverrides":[{"name":"api","command":["npm","run","seed:demo"]}]}'
```

---

## 6. Razorpay Webhook Setup

1. Open **Razorpay Dashboard -> Settings -> Webhooks -> Add New Webhook**.
2. **Webhook URL**: `https://shop.example.com/api/v1/payments/razorpay/webhook`
3. **Secret**: Use the same `RAZORPAY_WEBHOOK_SECRET` stored in AWS Secrets Manager.
4. **Active Events**: `payment.captured`, `payment.failed`, `order.paid`.

CloudFront forwards `/api/*` with `CachingDisabled` and `AllViewerExceptHostHeader` (preserving `x-razorpay-signature` and `x-razorpay-event-id`).

---

## 7. Rollback

1. **API rollback**: Point the ECS task definition to the previous ECR image tag (`<previous-sha>`), register a new revision, and update the service:
   ```bash
   aws ecs update-service --region ap-south-1 --cluster marketflow-cluster --service marketflow-api-service --task-definition marketflow-api:<previous-revision>
   ```
2. **Frontend rollback**: Re-checkout the previous commit, run `npm run build --prefix client`, sync `client/dist` to S3, and invalidate CloudFront (`/*`).

---

## 8. Teardown

1. Empty the S3 bucket (required before Terraform can delete it):
   ```bash
   S3_BUCKET=$(terraform -chdir=infra output -raw s3_bucket_name)
   aws s3 rm "s3://$S3_BUCKET" --recursive
   ```
2. Disable `deletion_protection` on DocumentDB in `infra/documentdb.tf` (set `deletion_protection = false` and `skip_final_snapshot = true` if you do not want a final snapshot), apply, then destroy:
   ```bash
   cd infra
   terraform destroy \
     -var="domain_name=shop.example.com" \
     -var="route53_zone_id=Z1234567890ABC" \
     -var="github_repo=your-org/marketfow-mern-ecommerce"
   ```
