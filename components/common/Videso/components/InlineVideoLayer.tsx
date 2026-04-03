import React, { useState } from "react";

import { useMediaPlayback } from "@/components/media/hooks/useMediaPlayback";
import { VideoPlayer } from "@/components/VideoPlayer/VideoPlayer";
import { Skeleton } from "@/components/ui/skeleton";
import { MediaVideo } from "../types";
import {
  SINGLE_VIDEO_MAX_HEIGHT,
  SINGLE_VIDEO_MAX_WIDTH,
  VideoPostVisibilityState,
} from "../utils";

export function InlineVideoLayer({
  video,
  mediaClassName,
  maxHeightRem = SINGLE_VIDEO_MAX_HEIGHT,
  onClick,
  preload,
  respectVideoAspectRatio,
  visibilityState,
  onLoaded,
}: {
  video: MediaVideo;
  mediaClassName: string;
  maxHeightRem?: number;
  onClick?: React.MouseEventHandler<HTMLElement>;
  preload: string;
  respectVideoAspectRatio: boolean;
  visibilityState: VideoPostVisibilityState;
  onLoaded?: (metadata: { width: number; height: number }) => void;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const {
    mediaRef,
    muted,
    syncSession,
    handleLoadedMetadata,
    handlePause,
    handlePlay,
    handleTimeUpdate,
    handleVolumeChange,
  } = useMediaPlayback<HTMLVideoElement>({
    kind: "video",
    mediaId: `video:${video.url}`,
    autoPlay: visibilityState === VideoPostVisibilityState.ACTIVE,
    defaultMuted: true,
    visibilityState,
  });

  const playerSrc = video.url.includes("#t=")
    ? video.url
    : `${video.url}#t=0.001`;

  const playerStyle = {
    height: "auto",
    maxHeight: respectVideoAspectRatio
      ? `${maxHeightRem}rem`
      : undefined,
    ["--media-object-fit" as const]: respectVideoAspectRatio
      ? "contain"
      : "cover",
  };

  return (
    <>
      <div
        className={`relative overflow-hidden w-full ${status === "loading" ? "w-full! h-120" : ""}`}
      >
        <VideoPlayer
          src={playerSrc}
          className={`${mediaClassName} bg-black rounded-none!`}
          style={playerStyle}
          controlsVariant="compact"
          onExpand={(event) => {
            syncSession();
            onClick?.(event);
          }}
          videoRef={mediaRef}
          videoProps={{
            loop: true,
            playsInline: true,
            preload,
            muted,
            style: {
              height: "auto",
              maxHeight: respectVideoAspectRatio
                ? `${maxHeightRem}rem`
                : undefined,
            },
            onLoadStart: () => {
              setStatus("loading");
            },
            onLoadedData: () => {
              setStatus("loaded");
            },
            onError: () => setStatus("error"),
            onLoadedMetadata: (event) => {
              handleLoadedMetadata(event);

              const { videoWidth, videoHeight } = event.currentTarget;

              if (videoWidth > 0 && videoHeight > 0) {
                onLoaded?.({
                  width: videoWidth,
                  height: videoHeight,
                });
              }
            },
            onPlay: handlePlay,
            onPause: handlePause,
            onTimeUpdate: handleTimeUpdate,
            onVolumeChange: handleVolumeChange,
          }}
        />

        {status === "loading" && (
          <Skeleton
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{
              maxHeight: respectVideoAspectRatio
                ? `${maxHeightRem}rem`
                : undefined,
              maxWidth: respectVideoAspectRatio
                ? `${SINGLE_VIDEO_MAX_WIDTH}rem`
                : undefined,
            }}
          />
        )}
      </div>

    </>
  );
}
