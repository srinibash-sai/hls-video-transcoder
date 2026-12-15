# API

The frontend routes use `/api/v1/videos`. Processing-worker routes use `/internal/api/v1/videos`.

## Frontend

- `POST /api/v1/videos/upload-url` accepts `fileName`, `contentType`, and `fileSize`; returns a `videoId`, presigned PUT `uploadUrl`, `objectKey`, `expiresInSeconds`, `method`, and required `headers` (`201`). Upload the file directly to the returned URL using the returned method and headers.
- `GET /api/v1/videos?status=COMPLETE&page=0&size=20` returns a page of videos. The default status is `COMPLETE`, so the default result is the playable catalog. `status` accepts `UPLOADING`, `PROCESSING`, `COMPLETE`, or `FAILED`; `page` is zero-based, and `size` must be between 1 and 100. Results are ordered newest first, with video ID as a tie-breaker.
- `GET /api/v1/videos/{videoId}/status` returns `videoId`, the full processing `status`, and `updatedAt`.
- `GET /api/v1/videos/{videoId}` returns `videoId`, `originalFileName`, `status`, `durationInSeconds`, `width`, `height`, `createdAt`, `updatedAt`, and `playbackUrl`. Metadata and the playback URL are null until processing completes. `playbackUrl` points to the HLS master playlist on CloudFront when `CLOUDFRONT_URL` is configured.

All API timestamp fields use the UTC format `dd-MM-yyyy HH:mm` (for example, `16-12-2026 00:07`).

The shared catalog is public: with no login or ownership model, every visitor can see videos in every status through the list endpoint. Do not upload private content under this model.

The output CloudFront distribution is publicly readable over HTTPS; it does not use signed cookies. Configure the video service's `CLOUDFRONT_URL` environment variable with the Terraform `cloudfront_url` output (for example, `terraform output -raw cloudfront_url`). No playback-access endpoint is needed for this distribution.

## Processing worker

- `PATCH /internal/api/v1/videos/{videoId}/status/processing` starts processing (`204`).
- `POST /internal/api/v1/videos/{videoId}/processing-complete` accepts positive `durationInSeconds`, `width`, and `height`, plus a non-blank `masterPlaylistKey` (`204`).
- `PATCH /internal/api/v1/videos/{videoId}/status/failed` marks processing as failed (`204`).
- `GET /internal/api/v1/videos/{videoId}/processing-status` returns whether processing is complete.

The internal routes are intended for the processing component. Authentication and authorization are not configured in the service. In particular, do not expose the internal routes directly to browsers.
