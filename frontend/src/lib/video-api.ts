import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import type {
  UploadUrlRequest,
  UploadUrlResponse,
  Video,
  VideoPage,
  VideoStatus,
  VideoStatusResponse,
} from "@/types/video";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_VIDEO_API_URL ?? "http://localhost:8080/api/v1",
  headers: { Accept: "application/json" },
});

function getErrorMessage(error: AxiosError): string {
  const response = error.response;
  if (!response) {
    return error.message;
  }

  const body: unknown = response.data;
  let message =
    typeof body === "string"
      ? body
      : body == null
        ? response.statusText
        : JSON.stringify(body);

  if (body) {
    if (typeof body === "object") {
      const details = body as { message?: unknown; detail?: unknown };
      if (typeof details.message === "string") {
        message = details.message;
      } else if (typeof details.detail === "string") {
        message = details.detail;
      }
    } else if (typeof body === "string") {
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
  }

  return message || `Request failed with status ${response.status}`;
}

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await api.request<T>(config);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(getErrorMessage(error));
    }
    throw error;
  }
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
  return request<VideoPage>({ url: `/videos?${query.toString()}` });
}

export function getVideo(videoId: string): Promise<Video> {
  return request<Video>({ url: `/videos/${encodeURIComponent(videoId)}` });
}

export function getVideoStatus(
  videoId: string,
): Promise<VideoStatusResponse> {
  return request<VideoStatusResponse>(
    { url: `/videos/${encodeURIComponent(videoId)}/status` },
  );
}

export function createUploadUrl(
  details: UploadUrlRequest,
): Promise<UploadUrlResponse> {
  return request<UploadUrlResponse>({
    url: "/videos/upload-url",
    method: "POST",
    headers: { "Content-Type": "application/json" },
    data: details,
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
