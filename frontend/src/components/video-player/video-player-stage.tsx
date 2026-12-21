import type { RefObject } from "react";
import {
  LoaderCircle,
  MonitorPlay,
  TriangleAlert,
} from "lucide-react";
import type { Video } from "@/types/video";

interface VideoPlayerStageProps {
  video: Video;
  playable: boolean;
  videoElement: RefObject<HTMLVideoElement | null>;
  statusError: string | null;
  playerError: string | null;
}

export function VideoPlayerStage({
  video,
  playable,
  videoElement,
  statusError,
  playerError,
}: VideoPlayerStageProps) {
  return (
    <>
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
    </>
  );
}
