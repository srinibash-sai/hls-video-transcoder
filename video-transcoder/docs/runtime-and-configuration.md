# Runtime and configuration

The application is a Java 21 Spring Boot worker. `application.yaml` binds worker settings from environment variables, including the SQS queue, S3 buckets, AWS region, concurrency, FFmpeg paths, workspace path, and HLS rendition settings.

The Docker image installs FFmpeg and runs the packaged application. AWS clients use the default credentials provider; `AWS_ENDPOINT` can override the AWS service endpoint.
