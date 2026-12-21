import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { VideoPage } from "@/types/video";

interface VideoLibraryPaginationProps {
  page: number;
  result: VideoPage;
  onPageChange: (page: number) => void;
}

export function VideoLibraryPagination({
  page,
  result,
  onPageChange,
}: VideoLibraryPaginationProps) {
  if (result.totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-8 flex items-center justify-between border-t border-[#e5e3db] pt-5">
      <p className="text-sm text-[#818a83]">
        Page{" "}
        <span className="font-medium text-[#34423b]">{page + 1}</span> of{" "}
        <span className="font-medium text-[#34423b]">{result.totalPages}</span>
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        >
          <ArrowLeft size={15} />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page + 1 >= result.totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ArrowRight size={15} />
        </Button>
      </div>
    </div>
  );
}
