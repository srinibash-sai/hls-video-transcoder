# Data flow

Objects created in the input S3 bucket generate SQS messages. The Fargate task can read from the queue and input bucket, and write transcoded output to the output bucket.
