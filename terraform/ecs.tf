# ---------------------------------------------------------------
# ECR repository
# ---------------------------------------------------------------
resource "aws_ecr_repository" "transcoder" {
  name = "${var.name_prefix}-transcoder"
}

# ---------------------------------------------------------------
# ECS cluster, task definition, service
# ---------------------------------------------------------------
resource "aws_ecs_cluster" "main" {
  name = "${var.name_prefix}-cluster"
}

resource "aws_ecs_task_definition" "transcoder" {
  family                   = "${var.name_prefix}-transcoder"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 1024
  memory                   = 2048
  execution_role_arn       = aws_iam_role.execution.arn
  task_role_arn            = aws_iam_role.task.arn

  container_definitions = jsonencode([{
    name      = "transcoder"
    image     = "${aws_ecr_repository.transcoder.repository_url}:latest"
    essential = true
    environment = [
      { name = "QUEUE_URL", value = aws_sqs_queue.video_queue.url },
      { name = "INPUT_BUCKET", value = aws_s3_bucket.input.bucket },
      { name = "OUTPUT_BUCKET", value = aws_s3_bucket.output.bucket },
      { name = "AWS_REGION", value = var.region }
    ]
  }])
}

resource "aws_ecs_service" "transcoder" {
  name            = "${var.name_prefix}-transcoder"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.transcoder.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = [aws_subnet.private.id]
    security_groups  = [aws_security_group.task.id]
    assign_public_ip = false
  }

  depends_on = [
    aws_vpc_endpoint.ecr_api,
    aws_vpc_endpoint.ecr_dkr,
    aws_vpc_endpoint.s3,
  ]
}
