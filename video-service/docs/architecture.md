# Architecture

The Video Service is a Spring Boot HTTP application. It creates S3 presigned PUT URLs, tracks video records in PostgreSQL, exposes frontend endpoints for upload, status, catalog, and player metadata, and accepts processing status and metadata updates from the worker. Completed video responses can include a public CloudFront HLS manifest URL when `CLOUDFRONT_URL` is configured.

The system also includes direct browser-to-S3 upload, S3-to-SQS notifications, an ECS transcoding worker, an output S3 bucket, and CloudFront delivery. The output bucket is private and CloudFront reads it through origin access control; CloudFront viewer access is public, with no signed-cookie authorization configured.
