import Link from "next/link";
import { formatVideoDate } from "@/lib/video-formatters";
import type { Video } from "@/types/video";
import { VideoArtwork } from "./video-artwork";
import { VideoStatusBadge } from "../videos/video-status-badge";

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link
      href={`/videos/${video.videoId}`}
      className="group overflow-hidden rounded-2xl border border-[#e7e5dd] bg-white transition-all hover:-translate-y-0.5 hover:border-[#d1d2c7] hover:shadow-[0_16px_40px_-28px_rgba(27,46,39,0.35)]"
    >
      <VideoArtwork video={video} />
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h2
            className="min-w-0 flex-1 truncate text-sm font-semibold tracking-[-0.02em] text-[#26332e]"
            title={video.originalFileName}
          >
            {video.originalFileName}
          </h2>
          <VideoStatusBadge status={video.status} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#818a83]">
          <span>{formatVideoDate(video.createdAt)}</span>
          <span>
            {video.width && video.height
              ? `${video.width} × ${video.height}`
              : "Resolution pending"}
          </span>
        </div>
      </div>
    </Link>
  );
}
