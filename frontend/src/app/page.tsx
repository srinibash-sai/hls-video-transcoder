"use client";

import { VideoCard } from "@/features/video-library/video-card";
import { VideoLibraryFeedback } from "@/features/video-library/video-library-feedback";
import { VideoLibraryHero } from "@/features/video-library/video-library-hero";
import { VideoLibraryPagination } from "@/features/video-library/video-library-pagination";
import { VideoLibraryToolbar } from "@/features/video-library/video-library-toolbar";
import { useVideoLibrary } from "@/features/video-library/use-video-library";

export default function Home() {
  const library = useVideoLibrary();

  return (
    <main className="mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
      <VideoLibraryHero result={library.result} />

      <section className="mt-10">
        <VideoLibraryToolbar
          status={library.status}
          search={library.search}
          onStatusChange={library.changeStatus}
          onSearchChange={library.setSearch}
        />
        <VideoLibraryFeedback
          isLoading={library.isLoading}
          error={library.error}
          isEmpty={library.visibleVideos.length === 0}
          search={library.search}
          status={library.status}
          onRetry={library.retry}
        />
        {!library.isLoading &&
          !library.error &&
          library.visibleVideos.length > 0 && (
            <>
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {library.visibleVideos.map((video) => (
                  <VideoCard key={video.videoId} video={video} />
                ))}
              </div>
              {library.result && (
                <VideoLibraryPagination
                  page={library.page}
                  result={library.result}
                  onPageChange={library.changePage}
                />
              )}
            </>
          )}
      </section>
    </main>
  );
}
