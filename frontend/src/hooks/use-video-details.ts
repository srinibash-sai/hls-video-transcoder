"use client";

import { useEffect, useState } from "react";
import { getVideo, getVideoStatus } from "@/lib/video-api";
import type { Video } from "@/types/video";

function messageFrom(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : "Something went wrong while loading this video.";
}

export function useVideoDetails(videoId: string) {
  const [video, setVideo] = useState<Video | null>(null);
  const [loadedVideoId, setLoadedVideoId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const isLoading = loadedVideoId !== videoId;

  useEffect(() => {
    let active = true;

    getVideo(videoId)
      .then((response) => {
        if (active) {
          setVideo(response);
          setLoadError(null);
          setLoadedVideoId(videoId);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadError(messageFrom(cause));
          setLoadedVideoId(videoId);
        }
      });

    return () => {
      active = false;
    };
  }, [videoId]);

  const videoStatus = video?.status;

  useEffect(() => {
    if (videoStatus !== "UPLOADING" && videoStatus !== "PROCESSING") {
      return;
    }

    let active = true;
    let timeout: ReturnType<typeof setTimeout>;

    async function refreshStatus() {
      try {
        const status = await getVideoStatus(videoId);
        if (!active) {
          return;
        }

        setStatusError(null);
        if (status.status === "COMPLETE") {
          const updatedVideo = await getVideo(videoId);
          if (active) {
            setVideo(updatedVideo);
          }
          return;
        }

        setVideo((current) =>
          current
            ? {
                ...current,
                status: status.status,
                updatedAt: status.updatedAt,
              }
            : current,
        );

        if (status.status !== "FAILED") {
          timeout = setTimeout(refreshStatus, 5000);
        }
      } catch (cause: unknown) {
        if (active) {
          setStatusError(messageFrom(cause));
          timeout = setTimeout(refreshStatus, 10000);
        }
      }
    }

    timeout = setTimeout(refreshStatus, 5000);
    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [videoStatus, videoId]);

  return { video, isLoading, loadError, statusError };
}
