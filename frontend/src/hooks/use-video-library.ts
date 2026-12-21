"use client";

import { useEffect, useMemo, useState } from "react";
import { listVideos } from "@/lib/video-api";
import {
  type VideoPage,
  type VideoStatus,
} from "@/types/video";

const PAGE_SIZE = 12;

export function useVideoLibrary() {
  const [status, setStatus] = useState<VideoStatus>("COMPLETE");
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [result, setResult] = useState<VideoPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    listVideos(status, page, PAGE_SIZE)
      .then((response) => {
        if (active) {
          setResult(response);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load videos. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [status, page, refreshKey]);

  const visibleVideos = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) {
      return result?.content ?? [];
    }

    return (result?.content ?? []).filter((video) =>
      video.originalFileName.toLocaleLowerCase().includes(query),
    );
  }, [result, search]);

  function changeStatus(nextStatus: VideoStatus) {
    setStatus(nextStatus);
    setPage(0);
    setIsLoading(true);
    setError(null);
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    setIsLoading(true);
    setError(null);
  }

  function retry() {
    setIsLoading(true);
    setError(null);
    setRefreshKey((current) => current + 1);
  }

  return {
    status,
    page,
    search,
    result,
    isLoading,
    error,
    visibleVideos,
    setSearch,
    changeStatus,
    changePage,
    retry,
  };
}
