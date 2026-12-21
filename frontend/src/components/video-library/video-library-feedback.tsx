import Link from "next/link";
import { Film, LoaderCircle, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getVideoStatusName } from "@/components/videos/video-status-badge";
import type { VideoStatus } from "@/types/video";

export function VideoLibraryLoading() {
  return (
    <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#79847c]">
      <LoaderCircle size={18} className="animate-spin" />
      Gathering your videos…
    </div>
  );
}

interface VideoLibraryErrorProps {
  message: string;
  onRetry: () => void;
}

export function VideoLibraryError({
  message,
  onRetry,
}: VideoLibraryErrorProps) {
  return (
    <div
      role="alert"
      className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-[#efd4cc] bg-[#fff5f1] p-4 text-sm text-[#914f3e]"
    >
      <div>
        <p className="font-semibold">We couldn&apos;t load your videos</p>
        <p className="mt-1 text-[#a46c5d]">{message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

interface VideoLibraryEmptyProps {
  search: string;
  status: VideoStatus;
}

export function VideoLibraryEmpty({
  search,
  status,
}: VideoLibraryEmptyProps) {
  return (
    <div className="mt-7 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dcdcd2] bg-white/60 px-6 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#e9eee2] text-[#547052]">
        {search ? <Search size={20} /> : <Film size={21} />}
      </span>
      <h3 className="mt-4 text-base font-semibold text-[#34423b]">
        {search ? "No matching videos" : "Nothing here just yet"}
      </h3>
      <p className="mt-1 max-w-sm text-sm leading-6 text-[#818a83]">
        {search
          ? "Try another title or clear your search."
          : status === "COMPLETE"
            ? "Upload a video and it will appear here once it’s ready."
            : `There are no videos with the “${getVideoStatusName(status)}” status on this page.`}
      </p>
      {!search && status === "COMPLETE" && (
        <Link
          href="/upload"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#19332f] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#294b43]"
        >
          <Upload size={15} />
          Upload your first video
        </Link>
      )}
    </div>
  );
}

interface VideoLibraryFeedbackProps extends VideoLibraryEmptyProps {
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  onRetry: () => void;
}

export function VideoLibraryFeedback({
  isLoading,
  error,
  isEmpty,
  search,
  status,
  onRetry,
}: VideoLibraryFeedbackProps) {
  if (error) {
    return <VideoLibraryError message={error} onRetry={onRetry} />;
  }

  if (isLoading) {
    return <VideoLibraryLoading />;
  }

  return isEmpty ? <VideoLibraryEmpty search={search} status={status} /> : null;
}
