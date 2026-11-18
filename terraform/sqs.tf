# ---------------------------------------------------------------
# SQS queue + permission for S3 to send messages + S3 notification
# ---------------------------------------------------------------
resource "aws_sqs_queue" "video_queue" {
  name                       = "${var.name_prefix}-queue"
  visibility_timeout_seconds = 900 # should be longer than your longest transcode
  receive_wait_time_seconds  = 20  # long polling
}

resource "aws_sqs_queue_policy" "allow_s3" {
  queue_url = aws_sqs_queue.video_queue.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "s3.amazonaws.com" }
      Action    = "sqs:SendMessage"
      Resource  = aws_sqs_queue.video_queue.arn
      Condition = {
        ArnEquals = { "aws:SourceArn" = aws_s3_bucket.input.arn }
      }
    }]
  })
}

resource "aws_s3_bucket_notification" "input_upload" {
  bucket = aws_s3_bucket.input.id

  queue {
    queue_arn = aws_sqs_queue.video_queue.arn
    events    = ["s3:ObjectCreated:*"]
  }

  depends_on = [aws_sqs_queue_policy.allow_s3]
}