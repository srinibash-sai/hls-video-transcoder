"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Hls from "hls.js";
import {
  ArrowLeft,
  Clock3,
  Film,
  LoaderCircle,
  MonitorPlay,
  TriangleAlert,
} from "lucide-react";
import {
  formatDuration,
  formatVideoDate,
  getVideo,
  getVideoStatus,
  type Video,
  type VideoStatus,
} from "@/lib/videos";

const statusNames: Record<VideoStatus, string> = {
  UPLOADING: "Uploading",
  PROCESSING: "Processing",
  COMPLETE: "Ready to watch",
  FAILED: "Processing failed",
};

const statusStyles: Record<VideoStatus, string> = {
  UPLOADING: "bg-[#fff1d7] text-[#9c6a12]",
  PROCESSING: "bg-[#e7eaff] text-[#555db6]",
  COMPLETE: "bg-[#e7f2d5] text-[#476c20]",
  FAILED: "bg-[#f9e3df] text-[#a54c3c]",
};

function messageFrom(cause: unknown): string {
  return cause instanceof Error
    ? cause.message
    : "Something went wrong while loading this video.";
}

export default function VideoPlayerPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[65vh] items-center justify-center gap-3 text-sm text-[#79847c]">
          <LoaderCircle size={19} className="animate-spin" />
          Loading video…
        </div>
      }
    >
      <VideoPlayerContent />
    </Suspense>
  );
}

function VideoPlayerContent() {
  const { videoId } = useParams<{ videoId: string }>();
  const videoElement = useRef<HTMLVideoElement>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [loadedVideoId, setLoadedVideoId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [playerError, setPlayerError] = useState<string | null>(null);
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
    if (
      videoStatus !== "UPLOADING" &&
      videoStatus !== "PROCESSING"
    ) {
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

  useEffect(() => {
    const element = videoElement.current;
    if (!element || !video?.playbackUrl) {
      return;
    }

    setPlayerError(null);

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(video.playbackUrl);
      hls.attachMedia(element);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setPlayerError(
            "The video stream could not be played. Check the playback URL and storage CORS settings, then try again.",
          );
        }
      });

      return () => {
        hls.destroy();
        element.pause();
        element.removeAttribute("src");
        element.load();
      };
    }

    if (element.canPlayType("application/vnd.apple.mpegurl")) {
      element.src = video.playbackUrl;
      return () => {
        element.pause();
        element.removeAttribute("src");
        element.load();
      };
    }

    setPlayerError("This browser does not support HLS video playback.");
  }, [video?.playbackUrl]);

  const playable = video?.status === "COMPLETE" && Boolean(video.playbackUrl);

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#748078] transition-colors hover:text-[#26332e]"
      >
        <ArrowLeft size={16} />
        Back to library
      </Link>

      {isLoading ? (
        <div className="flex min-h-[65vh] items-center justify-center gap-3 text-sm text-[#79847c]">
          <LoaderCircle size={19} className="animate-spin" />
          Loading video…
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="mx-auto mt-12 max-w-xl rounded-2xl border border-[#efd4cc] bg-white p-7 text-center"
        >
          <TriangleAlert className="mx-auto text-[#ad624e]" size={23} />
          <h1 className="mt-4 text-lg font-semibold text-[#34423b]">
            We couldn&apos;t open this video
          </h1>
          <p className="mt-2 text-sm text-[#818a83]">{loadError}</p>
        </div>
      ) : video ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section>
            <div className="overflow-hidden rounded-[24px] bg-[#101713] shadow-[0_24px_70px_-38px_rgba(18,34,27,0.5)]">
              {playable ? (
                <div className="relative aspect-video">
                  <video
                    ref={videoElement}
                    className="absolute inset-0 size-full"
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={video.originalFileName}
                  />
                </div>
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center px-6 text-center text-white">
                  {video.status === "FAILED" ? (
                    <TriangleAlert size={27} className="text-[#f1a08a]" />
                  ) : (
                    <div className="flex size-14 items-center justify-center rounded-full border border-white/15 bg-white/5">
                      {video.status === "COMPLETE" ? (
                        <MonitorPlay size={23} className="text-[#c7f36b]" />
                      ) : (
                        <LoaderCircle
                          size={23}
                          className="animate-spin text-[#c7f36b]"
                        />
                      )}
                    </div>
                  )}
                  <h1 className="mt-5 text-lg font-semibold tracking-[-0.025em]">
                    {video.status === "FAILED"
                      ? "This video couldn’t be processed"
                      : video.status === "COMPLETE"
                        ? "Playback isn’t available"
                        : "Your video is getting ready"}
                  </h1>
                  <p className="mt-2 max-w-md text-sm leading-6 text-white/55">
                    {video.status === "FAILED"
                      ? "The processing service reported a failure. You can try uploading the video again."
                      : video.status === "COMPLETE"
                        ? "The video is marked ready, but no playback URL was returned. Check the playback/CDN configuration."
                        : "This page will update automatically when processing is complete."}
                  </p>
                  {statusError && (
                    <p className="mt-3 max-w-md text-xs text-[#f1a08a]">
                      Status refresh failed: {statusError}
                    </p>
                  )}
                </div>
              )}
            </div>

            {playerError && playable && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-[#efd4cc] bg-[#fff5f1] px-4 py-3 text-sm text-[#914f3e]"
              >
                {playerError}
              </p>
            )}

            <div className="mt-6">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[video.status]}`}
                >
                  {statusNames[video.status]}
                </span>
                {video.durationInSeconds !== null && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#818a83]">
                    <Clock3 size={14} />
                    {formatDuration(video.durationInSeconds)}
                  </span>
                )}
              </div>
              <h1 className="mt-3 break-words text-2xl font-semibold tracking-[-0.045em] text-[#26332e] sm:text-3xl">
                {video.originalFileName}
              </h1>
              <p className="mt-2 text-sm text-[#818a83]">
                Added {formatVideoDate(video.createdAt)}
              </p>
            </div>
          </section>

          <aside className="h-fit rounded-[22px] border border-[#e5e3db] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8b938b]">
              <Film size={15} />
              Video details
            </div>
            <dl className="mt-5 divide-y divide-[#eeede7]">
              <div className="flex items-start justify-between gap-3 py-3 first:pt-0">
                <dt className="text-xs text-[#818a83]">Status</dt>
                <dd className="text-right text-xs font-medium text-[#34423b]">
                  {statusNames[video.status]}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 py-3">
                <dt className="text-xs text-[#818a83]">Duration</dt>
                <dd className="text-right text-xs font-medium text-[#34423b]">
                  {formatDuration(video.durationInSeconds)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 py-3">
                <dt className="text-xs text-[#818a83]">Resolution</dt>
                <dd className="text-right text-xs font-medium text-[#34423b]">
                  {video.width && video.height
                    ? `${video.width} × ${video.height}`
                    : "Not available"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 py-3 last:pb-0">
                <dt className="text-xs text-[#818a83]">Updated</dt>
                <dd className="text-right text-xs font-medium text-[#34423b]">
                  {formatVideoDate(video.updatedAt)}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
