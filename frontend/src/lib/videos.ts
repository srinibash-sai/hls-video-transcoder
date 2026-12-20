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

const API_BASE_URL = "/video-api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Accept", "application/json");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    let message = body || response.statusText;

    if (body) {
      try {
        const payload: unknown = JSON.parse(body);
        if (typeof payload === "object" && payload !== null) {
          const details = payload as { message?: unknown; detail?: unknown };
          if (typeof details.message === "string") {
            message = details.message;
          } else if (typeof details.detail === "string") {
            message = details.detail;
          }
        }
      } catch {
        message = body;
      }
    }

    throw new Error(
      message || `Request failed with status ${response.status}`,
    );
  }

  return (await response.json()) as T;
}

export function listVideos(
  status: VideoStatus,
  page: number,
  size: number,
): Promise<VideoPage> {
  const query = new URLSearchParams({
    status,
    page: String(page),
    size: String(size),
  });
  return request<VideoPage>(`/videos?${query.toString()}`);
}

export function getVideo(videoId: string): Promise<Video> {
  return request<Video>(`/videos/${encodeURIComponent(videoId)}`);
}

export function getVideoStatus(
  videoId: string,
): Promise<VideoStatusResponse> {
  return request<VideoStatusResponse>(
    `/videos/${encodeURIComponent(videoId)}/status`,
  );
}

export function createUploadUrl(
  details: UploadUrlRequest,
): Promise<UploadUrlResponse> {
  return request<UploadUrlResponse>("/videos/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(details),
  });
}

export function uploadToStorage(
  upload: UploadUrlResponse,
  file: File,
  onProgress: (progress: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(upload.method, upload.uploadUrl);

    for (const [name, value] of Object.entries(upload.headers)) {
      xhr.setRequestHeader(name, value);
    }

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(
          new Error(
            `Storage upload failed with status ${xhr.status}. Check the storage CORS configuration and try again.`,
          ),
        );
      }
    });
    xhr.addEventListener("error", () => {
      reject(
        new Error(
          "Could not reach video storage. Check its CORS configuration and your connection, then try again.",
        ),
      );
    });
    xhr.addEventListener("abort", () => {
      reject(new Error("The video upload was interrupted."));
    });

    xhr.send(file);
  });
}

export function formatVideoDate(value: string | null): string {
  if (!value) {
    return "Date unavailable";
  }

  const backendDate = value.match(
    /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2})$/,
  );
  const date = backendDate
    ? new Date(
        Date.UTC(
          Number(backendDate[3]),
          Number(backendDate[2]) - 1,
          Number(backendDate[1]),
          Number(backendDate[4]),
          Number(backendDate[5]),
        ),
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) {
    return "Duration pending";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
