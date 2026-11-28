# Queue processing

`SqsWorker` polls the configured SQS queue for S3 event notifications. It extends message visibility while a job is running, passes valid S3 records to the pipeline, and deletes the message after successful processing. Before transcoding, the pipeline checks the video service's processing-status endpoint and skips videos already marked complete. Processing failures leave the message for retry or queue redrive.

The worker handles the processing stage only; upload URL creation and client-side direct-to-S3 upload are outside this project.
