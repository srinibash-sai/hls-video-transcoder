# Processing flow

The intended system flow is:

1. The client requests an upload URL; the service creates a video record and returns a presigned S3 PUT URL.
2. The client uploads the source directly to the input bucket; S3 sends an object-created notification to SQS.
3. An ECS worker consumes the notification, transcodes the source to HLS, uploads output files, and reports processing status and metadata to the service.
4. After successful processing and metadata persistence, the worker removes the source and acknowledges the queue message.
5. After processing is complete, the frontend gets the public CloudFront master-playlist URL from the video detail API and requests the HLS playlist and segments directly from CloudFront.

The output CloudFront distribution currently allows public viewer access and does not use signed cookies. The service therefore returns a playback URL rather than issuing playback cookies. The service also does not currently implement the SQS consumer, transcoding, or asset cleanup; these belong to the processing component.
