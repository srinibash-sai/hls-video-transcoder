"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Film,
  LoaderCircle,
  Play,
  Search,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatDuration,
  formatVideoDate,
  listVideos,
  VIDEO_STATUSES,
  type Video,
  type VideoPage,
  type VideoStatus,
} from "@/lib/videos";

const PAGE_SIZE = 12;

const statusNames: Record<VideoStatus, string> = {
  UPLOADING: "Uploading",
  PROCESSING: "Processing",
  COMPLETE: "Ready to watch",
  FAILED: "Failed",
};

const statusStyles: Record<VideoStatus, string> = {
  UPLOADING: "bg-[#fff1d7] text-[#9c6a12]",
  PROCESSING: "bg-[#e7eaff] text-[#555db6]",
  COMPLETE: "bg-[#e7f2d5] text-[#476c20]",
  FAILED: "bg-[#f9e3df] text-[#a54c3c]",
};

const artworkStyles: Record<VideoStatus, string> = {
  UPLOADING: "from-[#f6d79d] via-[#d99d66] to-[#a8523e]",
  PROCESSING: "from-[#b5c5e8] via-[#737eae] to-[#363c61]",
  COMPLETE: "from-[#a3c4a0] via-[#427a70] to-[#19332f]",
  FAILED: "from-[#ecc1b5] via-[#c87964] to-[#763d39]",
};

function VideoArtwork({ video }: { video: Video }) {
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

function VideoCard({ video }: { video: Video }) {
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
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[video.status]}`}
          >
            {statusNames[video.status]}
          </span>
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

export default function Home() {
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

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <section className="relative overflow-hidden rounded-[28px] bg-[#19332f] px-6 py-8 text-white sm:px-10 sm:py-11">
        <div className="absolute -right-20 -top-28 size-80 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-16 size-56 rounded-full border border-white/10" />
        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#c7f36b]">
              Your video library
            </p>
            <h1 className="max-w-lg text-4xl font-medium leading-[1.08] tracking-[-0.055em] sm:text-5xl">
              Every story,
              <br />
              <span className="font-serif italic text-[#c7f36b]">
                one frame at a time.
              </span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-6 text-white/65">
              A calm place to keep your videos close, from the first upload to
              the final cut.
            </p>
          </div>
          <Link
            href="/upload"
            className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-[#c7f36b] px-5 text-sm font-semibold text-[#19332f] transition-colors hover:bg-[#d5fa8a]"
          >
            <Upload size={16} />
            Add a video
          </Link>
        </div>
        <div className="relative z-10 mt-9 flex items-center gap-2 border-t border-white/15 pt-5 text-xs text-white/55">
          <span className="size-1.5 rounded-full bg-[#c7f36b]" />
          {result
            ? `${result.totalElements} ${result.totalElements === 1 ? "video" : "videos"} in this view`
            : "Your personal video collection"}
        </div>
      </section>

      <section className="mt-10">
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
                onChange={(event) => setSearch(event.target.value)}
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
                    changeStatus(nextStatus);
                  }
                }}
                className="h-10 rounded-full border border-[#e5e3db] bg-white px-4 pr-8 text-sm font-medium text-[#34423b] outline-none focus:border-[#aab69d]"
              >
                {VIDEO_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {statusNames[value]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-4 rounded-2xl border border-[#efd4cc] bg-[#fff5f1] p-4 text-sm text-[#914f3e]"
          >
            <div>
              <p className="font-semibold">We couldn&apos;t load your videos</p>
              <p className="mt-1 text-[#a46c5d]">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsLoading(true);
                setError(null);
                setRefreshKey((current) => current + 1);
              }}
            >
              Retry
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#79847c]">
            <LoaderCircle size={18} className="animate-spin" />
            Gathering your videos…
          </div>
        ) : !error && visibleVideos.length === 0 ? (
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
                  : `There are no videos with the “${statusNames[status]}” status on this page.`}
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
        ) : (
          !error && (
            <>
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visibleVideos.map((video) => (
                  <VideoCard key={video.videoId} video={video} />
                ))}
              </div>
              {result && result.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-between border-t border-[#e5e3db] pt-5">
                  <p className="text-sm text-[#818a83]">
                    Page <span className="font-medium text-[#34423b]">{page + 1}</span> of{" "}
                    <span className="font-medium text-[#34423b]">
                      {result.totalPages}
                    </span>
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 0}
                      onClick={() => changePage(page - 1)}
                    >
                      <ArrowLeft size={15} />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page + 1 >= result.totalPages}
                      onClick={() => changePage(page + 1)}
                    >
                      Next
                      <ArrowRight size={15} />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )
        )}
      </section>
    </main>
  );
}
