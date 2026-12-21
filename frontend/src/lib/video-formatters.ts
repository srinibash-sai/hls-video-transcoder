export function formatVideoDate(value: string | null): string {
  if (!value) {
    return "Date unavailable";
  }

  const backendDate = value.match(
    /^(\d{2})-(\d{2})-(\d{4}) (\d{2}):(\d{2})$/,
  );
  const date = backendDate
    ? new Date(
        Date.UTC(
          Number(backendDate[3]),
          Number(backendDate[2]) - 1,
          Number(backendDate[1]),
          Number(backendDate[4]),
          Number(backendDate[5]),
        ),
      )
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) {
    return "Duration pending";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
