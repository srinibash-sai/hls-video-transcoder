# HLS Video Transcoder

A video upload and HLS transcoding platform built with Next.js, Spring Boot, AWS services, and FFmpeg.

## Components

- `frontend` - Next.js web interface
- `video-service` - Spring Boot API and PostgreSQL database
- `video-transcoder` - SQS worker that creates HLS video renditions
- `terraform` - AWS infrastructure configuration
