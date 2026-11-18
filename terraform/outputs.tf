output "input_bucket_name" {
  value = aws_s3_bucket.input.bucket
}

output "output_bucket_name" {
  value = aws_s3_bucket.output.bucket
}

output "sqs_queue_url" {
  value = aws_sqs_queue.video_queue.url
}

output "ecr_repository_url" {
  value = aws_ecr_repository.transcoder.repository_url
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}