# HLS pipeline

`TranscodePipeline` downloads the event's object, probes it, creates the configured HLS renditions with FFmpeg, writes a master playlist, validates each rendition playlist, and uploads the HLS output. Output is stored under `videos/{video-name}/hls`.

The pipeline uses `JobStatusRepository` to check completion and call the video service's internal processing, completion, and failure endpoints. Completion sends the source duration and dimensions reported by ffprobe along with the master playlist object key.
