output "input_bucket_name" {
  value = aws_s3_bucket.input.bucket
}

output "output_bucket_name" {
  value = aws_s3_bucket.output.bucket
}

output "cloudfront_url" {
  description = "CloudFront URL for serving transcoded output"
  value       = "https://${aws_cloudfront_distribution.output.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "CloudFront distribution ID for the output bucket"
  value       = aws_cloudfront_distribution.output.id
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