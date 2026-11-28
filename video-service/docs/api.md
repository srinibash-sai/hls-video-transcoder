# API

The controllers expose public routes under `/api/v1/videos` and processing routes under `/internal/api/v1/videos`.

- `POST /api/v1/videos/upload-url` accepts `fileName`, `contentType`, and `fileSize`; returns a video ID, presigned PUT URL, object key, expiry, method, and required headers (`201`).
- `GET /api/v1/videos/{videoId}` returns the ID, original filename, and current status.
- `PATCH /internal/api/v1/videos/{videoId}/status/processing` starts processing (`204`).
- `POST /internal/api/v1/videos/{videoId}/processing-complete` accepts positive `durationInSeconds`, `width`, and `height`, plus a non-blank `masterPlaylistKey` (`204`).
- `PATCH /internal/api/v1/videos/{videoId}/status/failed` marks processing as failed (`204`).
- `GET /internal/api/v1/videos/{videoId}/processing-status` returns whether processing is complete.

The internal routes are intended for the processing component. Authentication and authorization are not configured in the inspected service source.
