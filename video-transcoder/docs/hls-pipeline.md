# HLS pipeline

`TranscodePipeline` downloads the event's object, probes it, creates the configured HLS renditions with FFmpeg, writes a master playlist, validates each rendition playlist, and uploads the HLS output. Output is stored under `videos/{video-name}/hls`.

Job status changes go through `JobStatusRepository`; the current implementation logs them through `NoOpJobStatusRepository`. No video metadata service call is implemented here.
