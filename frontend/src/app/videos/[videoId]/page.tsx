"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, LoaderCircle, TriangleAlert } from "lucide-react";
import {
  VideoDetailsHeader,
  VideoMetadata,
} from "@/features/video-player/video-details-panel";
import { VideoPlayerStage } from "@/features/video-player/video-player-stage";
import { useHlsPlayback } from "@/features/video-player/use-hls-playback";
import { useVideoDetails } from "@/features/video-player/use-video-details";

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
  const { video, isLoading, loadError, statusError } =
    useVideoDetails(videoId);
  const { videoElement, playerError } = useHlsPlayback(
    video?.playbackUrl ?? null,
  );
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
            <VideoPlayerStage
              video={video}
              playable={playable}
              videoElement={videoElement}
              statusError={statusError}
              playerError={playerError}
            />
            <VideoDetailsHeader video={video} />
          </section>
          <VideoMetadata video={video} />
        </div>
      ) : null}
    </main>
  );
}
