import { Search } from "lucide-react";
import { getVideoStatusName } from "@/components/videos/video-status-badge";
import { VIDEO_STATUSES, type VideoStatus } from "@/types/video";

interface VideoLibraryToolbarProps {
  status: VideoStatus;
  search: string;
  onStatusChange: (status: VideoStatus) => void;
  onSearchChange: (search: string) => void;
}

export function VideoLibraryToolbar({
  status,
  search,
  onStatusChange,
  onSearchChange,
}: VideoLibraryToolbarProps) {
  return (
    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#8b938b]">
          Browse collection
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.045em] text-[#26332e]">
          Your videos
        </h2>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="flex h-10 items-center gap-2 rounded-full border border-[#e5e3db] bg-white px-3.5 text-[#89918b] focus-within:border-[#aab69d]">
          <Search size={16} />
          <span className="sr-only">Search this page</span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search videos"
            className="w-full bg-transparent text-sm text-[#26332e] outline-none placeholder:text-[#a3aaa4] sm:w-40"
          />
        </label>
        <div className="flex items-center gap-2">
          <label htmlFor="status-filter" className="sr-only">
            Filter by video status
          </label>
          <span className="text-xs font-medium text-[#818a83]">Show</span>
          <select
            id="status-filter"
            value={status}
            onChange={(event) => {
              const nextStatus = VIDEO_STATUSES.find(
                (value) => value === event.target.value,
              );
              if (nextStatus) {
                onStatusChange(nextStatus);
              }
            }}
            className="h-10 rounded-full border border-[#e5e3db] bg-white px-4 pr-8 text-sm font-medium text-[#34423b] outline-none focus:border-[#aab69d]"
          >
            {VIDEO_STATUSES.map((value) => (
              <option key={value} value={value}>
                {getVideoStatusName(value)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
