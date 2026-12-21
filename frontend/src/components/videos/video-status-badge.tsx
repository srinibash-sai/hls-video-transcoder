import type { VideoStatus } from "@/types/video";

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

export function getVideoStatusName(status: VideoStatus): string {
  return statusNames[status];
}

export function getPlayerVideoStatusName(status: VideoStatus): string {
  return status === "FAILED" ? "Processing failed" : statusNames[status];
}

export function VideoStatusBadge({ status }: { status: VideoStatus }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyles[status]}`}
    >
      {statusNames[status]}
    </span>
  );
}

export function VideoStatusPill({ status }: { status: VideoStatus }) {
  return (
    <span
      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
    >
      {getPlayerVideoStatusName(status)}
    </span>
  );
}
