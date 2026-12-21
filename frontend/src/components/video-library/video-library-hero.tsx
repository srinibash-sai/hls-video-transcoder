import Link from "next/link";
import { Upload } from "lucide-react";
import type { VideoPage } from "@/types/video";

export function VideoLibraryHero({ result }: { result: VideoPage | null }) {
  return (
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
            A calm place to keep your videos close, from the first upload to the
            final cut.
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
  );
}
