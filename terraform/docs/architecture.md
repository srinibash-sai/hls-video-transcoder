# Architecture

Terraform creates an ECR repository and an ECS cluster running one Fargate transcoder task. The task receives its queue and bucket names as environment variables and uses separate execution and task IAM roles.
