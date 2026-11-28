# Architecture

The Video Service is a Spring Boot HTTP application. It creates S3 presigned PUT URLs, tracks video records in PostgreSQL, and exposes endpoints for processing status and metadata updates.

The described system also includes direct browser-to-S3 upload, S3-to-SQS notifications, an ECS transcoding worker, an output S3 bucket, and CloudFront delivery. Those worker, queue, output-bucket, and CloudFront integrations are not implemented in this service's current source.
