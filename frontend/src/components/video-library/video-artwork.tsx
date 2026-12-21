import { Film, Play } from "lucide-react";
import { formatDuration } from "@/lib/video-formatters";
import type { Video, VideoStatus } from "@/types/video";

const artworkStyles: Record<VideoStatus, string> = {
  UPLOADING: "from-[#f6d79d] via-[#d99d66] to-[#a8523e]",
  PROCESSING: "from-[#b5c5e8] via-[#737eae] to-[#363c61]",
  COMPLETE: "from-[#a3c4a0] via-[#427a70] to-[#19332f]",
  FAILED: "from-[#ecc1b5] via-[#c87964] to-[#763d39]",
};

export function VideoArtwork({ video }: { video: Video }) {
  return (
    <div
      className={`relative flex aspect-[1.62] items-center justify-center overflow-hidden bg-gradient-to-br ${artworkStyles[video.status]}`}
      aria-hidden="true"
    >
      <div className="absolute -left-7 -top-12 size-44 rounded-full border border-white/20" />
      <div className="absolute -right-10 -bottom-20 size-64 rounded-full border border-white/20" />
      <div className="absolute right-8 top-8 size-16 rounded-full bg-white/10 blur-xl" />
      <div className="relative flex size-14 items-center justify-center rounded-full border border-white/30 bg-black/10 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
        {video.status === "COMPLETE" ? (
          <Play size={22} fill="currentColor" className="ml-1" />
        ) : (
          <Film size={22} strokeWidth={1.5} />
        )}
      </div>
      {video.durationInSeconds !== null && (
        <span className="absolute bottom-3 right-3 rounded-md bg-black/55 px-2 py-1 text-[11px] font-medium text-white">
          {formatDuration(video.durationInSeconds)}
        </span>
      )}
    </div>
  );
}
