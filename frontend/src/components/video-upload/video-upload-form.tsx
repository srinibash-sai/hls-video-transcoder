import type { FormEvent, RefObject } from "react";
import { VideoFilePicker } from "./video-file-picker";
import { SelectedVideoFile } from "./selected-video-file";
import {
  UploadProgress,
  UploadSubmitButton,
} from "./upload-progress";
import type { UploadStep } from "@/hooks/use-video-upload";

interface VideoUploadFormProps {
  inputRef: RefObject<HTMLInputElement | null>;
  file: File | null;
  step: UploadStep;
  progress: number;
  error: string | null;
  busy: boolean;
  onChooseFile: (file: File | undefined) => void;
  onRemoveFile: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function VideoUploadForm({
  inputRef,
  file,
  step,
  progress,
  error,
  busy,
  onChooseFile,
  onRemoveFile,
  onSubmit,
}: VideoUploadFormProps) {
  return (
    <form onSubmit={onSubmit} className="mt-8">
      <VideoFilePicker
        file={file}
        busy={busy}
        inputRef={inputRef}
        onChoose={onChooseFile}
      />

      {file && (
        <SelectedVideoFile
          file={file}
          busy={busy}
          onRemove={onRemoveFile}
        />
      )}

      <UploadProgress step={step} progress={progress} />

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-[#efd4cc] bg-[#fff5f1] px-4 py-3 text-sm text-[#914f3e]"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <UploadSubmitButton busy={busy} step={step} hasFile={Boolean(file)} />
        <span className="text-xs text-[#89918b]">
          You can keep this page open while it uploads.
        </span>
      </div>
    </form>
  );
}
