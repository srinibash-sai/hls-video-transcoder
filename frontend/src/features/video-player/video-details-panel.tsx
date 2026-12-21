import { Clock3, Film } from "lucide-react";
import { formatDuration, formatVideoDate } from "@/lib/video-formatters";
import type { Video } from "@/types/video";
import {
  getPlayerVideoStatusName,
  VideoStatusPill,
} from "@/features/videos/video-status-badge";

export function VideoDetailsHeader({ video }: { video: Video }) {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <VideoStatusPill status={video.status} />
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
  );
}

export function VideoMetadata({ video }: { video: Video }) {
  return (
    <aside className="h-fit rounded-[22px] border border-[#e5e3db] bg-white p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#8b938b]">
          <Film size={15} />
          Video details
        </div>
        <dl className="mt-5 divide-y divide-[#eeede7]">
          <div className="flex items-start justify-between gap-3 py-3 first:pt-0">
            <dt className="text-xs text-[#818a83]">Status</dt>
            <dd className="text-right text-xs font-medium text-[#34423b]">
              {getPlayerVideoStatusName(video.status)}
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
  );
}
