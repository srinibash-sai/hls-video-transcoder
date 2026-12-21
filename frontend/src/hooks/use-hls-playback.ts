"use client";

import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";

export function useHlsPlayback(
  playbackUrl: string | null,
) {
  const videoElement = useRef<HTMLVideoElement>(null);
  const [playerErrorState, setPlayerErrorState] = useState<{
    playbackUrl: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    const element = videoElement.current;
    if (!element || !playbackUrl) {
      return;
    }

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(playbackUrl);
      hls.attachMedia(element);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setPlayerErrorState({
            playbackUrl,
            message:
              "The video stream could not be played. Check the playback URL and storage CORS settings, then try again.",
          });
        }
      });

      return () => {
        hls.destroy();
        element.pause();
        element.removeAttribute("src");
        element.load();
      };
    }

    if (element.canPlayType("application/vnd.apple.mpegurl")) {
      element.src = playbackUrl;
      return () => {
        element.pause();
        element.removeAttribute("src");
        element.load();
      };
    }

    setPlayerErrorState({
      playbackUrl,
      message: "This browser does not support HLS video playback.",
    });
  }, [playbackUrl]);

  return {
    videoElement,
    playerError:
      playerErrorState?.playbackUrl === playbackUrl
        ? playerErrorState.message
        : null,
  };
}
