# AWS HLS Video Transcoding Worker

A Java 21 / Spring Boot 3 worker for AWS Fargate. It polls SQS, downloads an input video from S3,
creates configured HLS renditions with FFmpeg, validates the playlists, uploads the HLS tree to S3,
and deletes the SQS message only after successful upload.

## Configuration

Set `WORKER_ENABLED=true` and provide `QUEUE_URL`, `INPUT_BUCKET`, and `OUTPUT_BUCKET`. The AWS SDK default credential chain supplies
credentials (recommended: ECS task role), and `AWS_REGION` selects the region.

| Environment variable | Default | Purpose |
|---|---:|---|
| `QUEUE_URL` | empty | SQS queue URL |
| `AWS_REGION` | `us-east-1` | AWS region |
| `INPUT_BUCKET` | empty | Default source bucket |
| `OUTPUT_BUCKET` | empty | HLS destination bucket |
| `STAGING_PREFIX` | `_staging` | Temporary upload prefix |
| `WORKER_ENABLED` | `true` | Start the SQS poller |
| `SQS_POLL_WAIT_SECONDS` | `20` | Long-poll duration |
| `SQS_MAX_MESSAGES` | `1` | Messages per receive call |
| `SQS_VISIBILITY_TIMEOUT_SECONDS` | `900` | Initial receive visibility timeout |
| `SQS_VISIBILITY_EXTENSION_SECONDS` | `1000` | Extended visibility timeout |
| `SQS_VISIBILITY_EXTENSION_INTERVAL_SECONDS` | `120` | Visibility extension interval |
| `MAX_CONCURRENT_JOBS` | `2` | Worker threads |
| `WORKSPACE_PATH` | `/tmp/transcoder` | Local job workspace |
| `HLS_SEGMENT_DURATION_SECONDS` | `4` | HLS segment target duration |

FFmpeg and ffprobe must be present in the image (`FFMPEG_PATH` and `FFPROBE_PATH` default to
`/usr/bin/ffmpeg` and `/usr/bin/ffprobe`). The Docker image installs FFmpeg.

## SQS message

```json
{
  "eventId": "job-2026-001",
  "eventType": "video.uploaded",
  "bucket": "video-inputs",
  "objectKey": "incoming/sample.mp4",
  "videoId": "video-123"
}
```

HLS output is written under:

`videos/video-123/hls/master.m3u8`

and per-rendition directories such as `.../hls/720p/index.m3u8`. Files are first uploaded to
`_staging/{eventId-or-jobId}/hls`, then copied to the deterministic publication prefix.

The worker reports a no-op status to logs through `JobStatusRepository`. Replace
`NoOpJobStatusRepository` or add a different bean implementing `JobStatusRepository` to persist job state.
Failed or invalid messages are not deleted and are retried or routed to a configured SQS dead-letter queue.

## Build and run

```bash
./mvnw clean package
java -jar target/video-transcoder-0.0.1-SNAPSHOT.jar
```

Docker build:

```bash
docker build -t video-transcoder .
docker run --env WORKER_ENABLED=true --env QUEUE_URL=... \
  --env INPUT_BUCKET=... --env OUTPUT_BUCKET=... video-transcoder
```

## Native image

A Maven `native` profile is available for Spring Boot/GraalVM builds:

```bash
./mvnw -Pnative -DskipTests package
```

Native compilation requires a GraalVM JDK and native toolchain. The runtime still executes external
FFmpeg/FFprobe binaries, so the native image container must include them at `/usr/bin/ffmpeg` and
`/usr/bin/ffprobe` (or set `FFMPEG_PATH`/`FFPROBE_PATH` accordingly).
