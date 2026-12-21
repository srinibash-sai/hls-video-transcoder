import { CloudUpload, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UploadStep } from "@/hooks/use-video-upload";

export function UploadProgress({
  step,
  progress,
}: {
  step: UploadStep;
  progress: number;
}) {
  if (step === "idle") {
    return null;
  }

  return (
    <div className="mt-5">
      <div className="mb-2 flex items-center justify-between text-xs font-medium text-[#69776e]">
        <span>
          {step === "signing"
            ? "Preparing secure upload…"
            : "Uploading your video…"}
        </span>
        {step === "uploading" && <span>{progress}%</span>}
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-[#e7e8df]"
        role="progressbar"
        aria-label="Video upload progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={step === "signing" ? 0 : progress}
      >
        <div
          className="h-full rounded-full bg-[#70934b] transition-[width]"
          style={{ width: `${step === "signing" ? 5 : progress}%` }}
        />
      </div>
    </div>
  );
}

export function UploadSubmitButton({
  busy,
  step,
  hasFile,
}: {
  busy: boolean;
  step: UploadStep;
  hasFile: boolean;
}) {
  return (
    <Button
      type="submit"
      disabled={busy || !hasFile}
      size="lg"
      className="h-11 rounded-full bg-[#19332f] px-6 text-white hover:bg-[#294b43]"
    >
      {busy ? (
        <>
          <LoaderCircle size={16} className="animate-spin" />
          {step === "signing" ? "Preparing…" : "Uploading…"}
        </>
      ) : (
        <>
          <CloudUpload size={16} />
          Start upload
        </>
      )}
    </Button>
  );
}
