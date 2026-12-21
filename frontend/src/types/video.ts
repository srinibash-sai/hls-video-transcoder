export const VIDEO_STATUSES = [
  "UPLOADING",
  "PROCESSING",
  "COMPLETE",
  "FAILED",
] as const;

export type VideoStatus = (typeof VIDEO_STATUSES)[number];

export interface Video {
  videoId: string;
  originalFileName: string;
  status: VideoStatus;
  durationInSeconds: number | null;
  width: number | null;
  height: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  playbackUrl: string | null;
}

export interface VideoPage {
  content: Video[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface VideoStatusResponse {
  videoId: string;
  status: VideoStatus;
  updatedAt: string | null;
}

export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface UploadUrlResponse {
  videoId: string;
  uploadUrl: string;
  objectKey: string;
  expiresInSeconds: number;
  method: string;
  headers: Record<string, string>;
}
