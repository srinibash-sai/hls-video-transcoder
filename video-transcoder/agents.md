# Video Transcoder

Java worker that consumes S3 upload events from SQS and creates HLS output in S3.

## Project documents

- [Queue processing](docs/queue-processing.md) — SQS polling, message visibility, and retry behavior.
- [HLS pipeline](docs/hls-pipeline.md) — Download, FFmpeg renditions, playlist validation, and job status.
- [Storage and workspace](docs/storage-and-workspace.md) — S3 object operations and temporary local files.
- [Runtime and configuration](docs/runtime-and-configuration.md) — Worker settings, dependencies, and container runtime.
