import { FileVideo2, X } from "lucide-react";
import { formatFileSize } from "@/lib/video-formatters";

interface SelectedVideoFileProps {
  file: File;
  busy: boolean;
  onRemove: () => void;
}

export function SelectedVideoFile({
  file,
  busy,
  onRemove,
}: SelectedVideoFileProps) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-[#e5e3db] bg-white p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eff2ea] text-[#52694f]">
          <FileVideo2 size={18} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#34423b]">
            {file.name}
          </p>
          <p className="mt-0.5 text-xs text-[#818a83]">
            {formatFileSize(file.size)} · {file.type || "Unknown type"}
          </p>
        </div>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={onRemove}
        aria-label="Remove selected file"
        className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#8a938c] transition-colors hover:bg-[#f4eeeb] hover:text-[#9d4c3e] disabled:opacity-40"
      >
        <X size={16} />
      </button>
    </div>
  );
}
