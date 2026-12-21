import type { ChangeEvent, DragEvent, RefObject } from "react";
import { CloudUpload, FileVideo2 } from "lucide-react";

interface VideoFilePickerProps {
  file: File | null;
  busy: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onChoose: (file: File | undefined) => void;
}

export function VideoFilePicker({
  file,
  busy,
  inputRef,
  onChoose,
}: VideoFilePickerProps) {
  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    onChoose(event.dataTransfer.files[0]);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChoose(event.target.files?.[0]);
  }

  return (
    <label
      htmlFor="video-file"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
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
        onChange={handleChange}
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
  );
}
