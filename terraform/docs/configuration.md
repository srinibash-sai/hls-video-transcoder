# Configuration

The AWS provider uses the `region` variable; `az` selects the private subnet's availability zone, and `name_prefix` names resources. Set `frontend_url` to the frontend's origin to allow it to access the input S3 bucket; it defaults to `http://localhost:3000`. Terraform outputs the bucket names, CloudFront URL and distribution ID for serving transcoded output, queue URL, ECR repository URL, and ECS cluster name.
