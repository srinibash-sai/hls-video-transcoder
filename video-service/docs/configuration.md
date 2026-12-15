# Configuration

Application settings are in `src/main/resources/application.yaml`; typed AWS/video settings use the `video` configuration prefix.

| Setting | Environment variable | Default |
| --- | --- | --- |
| Database URL | `DATABASE_URL` | `jdbc:postgresql://localhost:5432/video_service_db` |
| Database username | `DATABASE_USERNAME` | `user` |
| Database password | `DATABASE_PASSWORD` | `pass` |
| AWS region | `AWS_REGION` | `ap-south-1` |
| Input bucket | `INPUT_BUCKET` | Empty; required to create an upload URL |
| Presigned URL expiry in seconds | `PRESIGNED_URL_EXPIRATION_SECONDS` | `600` |
| Optional S3-compatible endpoint | `AWS_ENDPOINT` | Not set |
| Public CloudFront base URL | `CLOUDFRONT_URL` | Empty; set to Terraform's `cloudfront_url` output to include playback URLs in video responses |

AWS credentials are resolved through the AWS SDK default credentials provider. URL expiry must be between 1 and 604800 seconds.
