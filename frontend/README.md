# Frame frontend

The Next.js app provides a video library, upload workflow, and HLS player for
the video-service API.

## Run locally

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_VIDEO_API_URL` if
   the API is not running at `http://localhost:8080/api/v1`.
2. Install dependencies with `npm install`.
3. Start the frontend with `npm run dev`.

The app's `/video-api/videos` rewrite proxies video API requests to the
configured API base URL, so browser requests do not need cross-origin access
to the Spring service. Video bytes are uploaded directly to the presigned
storage URL; the storage bucket must allow browser `PUT` requests and the
`Content-Type` header from the frontend origin.

The list page queries one status at a time (default `COMPLETE`) and supports
pagination. The upload page accepts video files up to 5 GB. The player reads
the HLS playback URL returned by the API and uses hls.js where native HLS is
unavailable.

## Checks

```bash
npm run lint
npm run build
```
