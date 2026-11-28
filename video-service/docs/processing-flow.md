# Processing flow

The intended system flow is:

1. The client requests an upload URL; the service creates a video record and returns a presigned S3 PUT URL.
2. The client uploads the source directly to the input bucket; S3 sends an object-created notification to SQS.
3. An ECS worker consumes the notification, transcodes the source to HLS, uploads output files, and reports processing status and metadata to the service.
4. After successful processing and metadata persistence, the worker removes the source and acknowledges the queue message.
5. For playback, the service is described as issuing CloudFront signed cookies, after which the client requests the HLS playlist and segments from CloudFront.

In the current repository, the service implements upload URL creation and processing metadata/status endpoints. The SQS consumer, transcoding, asset cleanup, playback authorization, and CloudFront cookie issuance belong to components not present in this service source.
