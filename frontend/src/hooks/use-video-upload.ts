"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createUploadUrl, uploadToStorage } from "@/lib/video-api";
import type { UploadUrlRequest } from "@/types/video";

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024;
const VIDEO_CONTENT_TYPE = /^video\/[A-Za-z0-9.+-]+$/;

export type UploadStep = "idle" | "signing" | "uploading";

export function useVideoUpload() {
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

  function removeFile() {
    setFile(null);
    setProgress(0);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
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
      const uploadRequest: UploadUrlRequest = {
        fileName: file.name,
        contentType: file.type,
        fileSize: file.size,
      };
      const upload = await createUploadUrl(uploadRequest);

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

  return {
    inputRef,
    file,
    step,
    progress,
    error,
    busy,
    chooseFile,
    removeFile,
    handleSubmit,
  };
}
