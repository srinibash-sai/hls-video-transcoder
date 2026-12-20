"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CloudUpload,
  FileVideo2,
  LoaderCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createUploadUrl,
  formatFileSize,
  uploadToStorage,
} from "@/lib/videos";

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;
const VIDEO_CONTENT_TYPE = /^video\/[A-Za-z0-9.+-]+$/;

type UploadStep = "idle" | "signing" | "uploading";

export default function UploadPage() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<UploadStep>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const busy = step !== "idle";

  function chooseFile(nextFile: File | undefined) {
    if (!nextFile) {
      return;
    }

    setError(null);
    setProgress(0);
    setFile(nextFile);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!file) {
      setError("Choose a video file to upload.");
      return;
    }

    if (!VIDEO_CONTENT_TYPE.test(file.type)) {
      setError(
        "This file does not have a supported video content type. Choose a recognized video file and try again.",
      );
      return;
    }

    if (file.size < 1 || file.size > MAX_FILE_SIZE) {
      setError("Choose a video larger than 0 bytes and no larger than 5 GB.");
      return;
    }

    if (file.name.length > 255) {
      setError("The file name must be 255 characters or fewer.");
      return;
    }

    setStep("signing");
    setProgress(0);

    try {
      const upload = await createUploadUrl({
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
      });

      setStep("uploading");
      await uploadToStorage(upload, file, setProgress);
      router.push(`/videos/${upload.videoId}`);
    } catch (cause: unknown) {
      setStep("idle");
      setError(
        cause instanceof Error
          ? cause.message
          : "The upload could not be completed. Please try again.",
      );
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pb-16 pt-9 sm:px-8 sm:pt-12">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#748078] transition-colors hover:text-[#26332e]"
      >
        <ArrowLeft size={16} />
        Back to library
      </Link>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8b938b]">
            Add to your collection
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.06em] text-[#26332e] sm:text-5xl">
            Upload a video
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#77827a]">
            Select a video from your device. We&apos;ll securely send it for
            processing and let you know when it&apos;s ready to watch.
          </p>

          <form onSubmit={handleSubmit} className="mt-8">
            <label
              htmlFor="video-file"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                chooseFile(event.dataTransfer.files[0]);
              }}
              className={`group flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-[24px] border border-dashed px-6 py-10 text-center transition-colors ${
                file
                  ? "border-[#b4c29f] bg-[#f7f9f2]"
                  : "border-[#d7d9cf] bg-white/70 hover:border-[#9cae8c] hover:bg-white"
              }`}
            >
              <input
                ref={inputRef}
                id="video-file"
                type="file"
                accept="video/*"
                className="sr-only"
                disabled={busy}
                onChange={(event) => chooseFile(event.target.files?.[0])}
              />
              <span className="flex size-14 items-center justify-center rounded-2xl bg-[#e9eee2] text-[#4c6a50] transition-transform group-hover:scale-105">
                {file ? <FileVideo2 size={24} /> : <CloudUpload size={24} />}
              </span>
              <span className="mt-4 text-base font-semibold text-[#34423b]">
                {file ? "Video selected" : "Choose a video to upload"}
              </span>
              <span className="mt-1 text-sm text-[#818a83]">
                {file
                  ? "Select another file to replace it"
                  : "Browse your device or drag a file here"}
              </span>
              <span className="mt-4 rounded-full border border-[#e4e5dc] bg-white px-3 py-1.5 text-xs font-medium text-[#69776e]">
                MP4, MOV, WebM, MKV · up to 5 GB
              </span>
            </label>

            {file && (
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
                  onClick={() => {
                    setFile(null);
                    setProgress(0);
                    if (inputRef.current) {
                      inputRef.current.value = "";
                    }
                  }}
                  aria-label="Remove selected file"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#8a938c] transition-colors hover:bg-[#f4eeeb] hover:text-[#9d4c3e] disabled:opacity-40"
                >
                  <X size={16} />
                </button>
              </div>
            )}

            {busy && (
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
                    style={{
                      width: `${step === "signing" ? 5 : progress}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-[#efd4cc] bg-[#fff5f1] px-4 py-3 text-sm text-[#914f3e]"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                type="submit"
                size="lg"
                disabled={busy || !file}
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
              <span className="text-xs text-[#89918b]">
                You can keep this page open while it uploads.
              </span>
            </div>
          </form>
        </section>

        <aside className="rounded-[24px] border border-[#e5e3db] bg-white p-5 sm:p-6">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#eff2ea] text-[#52694f]">
            <ShieldCheck size={19} />
          </div>
          <h2 className="mt-4 text-base font-semibold text-[#34423b]">
            Your upload, protected
          </h2>
          <p className="mt-2 text-sm leading-6 text-[#818a83]">
            Your video is sent directly to secure storage using a temporary
            upload link. The link expires automatically.
          </p>
          <div className="mt-5 space-y-3 border-t border-[#eeede7] pt-5">
            {[
              "Files up to 5 GB",
              "Secure direct-to-storage transfer",
              "Processing begins after upload",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 text-xs font-medium text-[#68756c]"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-[#eaf2df] text-[#63843c]">
                  <Check size={12} strokeWidth={2.5} />
                </span>
                {item}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
