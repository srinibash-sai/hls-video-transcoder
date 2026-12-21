"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { UploadSecurityCard } from "@/features/video-upload/upload-security-card";
import { VideoUploadForm } from "@/features/video-upload/video-upload-form";
import { useVideoUpload } from "@/features/video-upload/use-video-upload";

export default function UploadPage() {
  const upload = useVideoUpload();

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
          <VideoUploadForm
            inputRef={upload.inputRef}
            file={upload.file}
            step={upload.step}
            progress={upload.progress}
            error={upload.error}
            busy={upload.busy}
            onChooseFile={upload.chooseFile}
            onRemoveFile={upload.removeFile}
            onSubmit={upload.handleSubmit}
          />
        </section>

        <UploadSecurityCard />
      </div>
    </main>
  );
}
