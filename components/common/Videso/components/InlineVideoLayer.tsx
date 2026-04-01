import React, { useState } from 'react'
import { SINGLE_VIDEO_MAX_HEIGHT, SINGLE_VIDEO_MAX_WIDTH, VideoPostVisibilityState } from '../utils';
import { MediaVideo } from '../types';
import { useMediaPlayback } from '@/components/media/hooks/useMediaPlayback';
import { Skeleton } from '@/components/ui/skeleton';

export function InlineVideoLayer({
  video,
  mediaClassName,
  onClick,
  overlay,
  preload,
  respectVideoAspectRatio,
  visibilityState,
  onLoaded,
}: {
  video: MediaVideo;
  mediaClassName: string;
  onClick?: (event: React.MouseEvent) => void;
  overlay?: React.ReactNode;
  preload: string;
  respectVideoAspectRatio: boolean;
  visibilityState: VideoPostVisibilityState;
  onLoaded?: () => void;
}) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const {
    elementRef,
    mediaRef,
    muted,
    playing,
    toggleMute,
    togglePlayback,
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
    onRelease: (element) => {
      element.pause();
      element.removeAttribute("src");
      element.load();
    },
  });

  return (
    <>
      <div
        className={`relative overflow-hidden w-full ${status === "loading" ? "w-full! h-[30rem]" : ""}`}
      >
        <video
          ref={mediaRef}
          src={video.url.includes("#t=") ? video.url : `${video.url}#t=0.001`}
          muted={muted}
          loop
          playsInline
          preload={preload}
          className={`${mediaClassName} object-cover! transition-opacity duration-300`}
          style={
            respectVideoAspectRatio
              ? { maxHeight: `${SINGLE_VIDEO_MAX_HEIGHT}rem` }
              : undefined
          }
          onLoadStart={() => {
            setStatus("loading");
          }}
          onLoadedData={() => {
            setStatus("loaded");
            onLoaded?.();
          }}
          onError={() => setStatus("error")}
          onLoadedMetadata={handleLoadedMetadata}
          onPlay={handlePlay}
          onPause={handlePause}
          onTimeUpdate={handleTimeUpdate}
          onVolumeChange={handleVolumeChange}
        />

        {status === "loading" && (
          <Skeleton
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{
              maxHeight: respectVideoAspectRatio
                ? `${SINGLE_VIDEO_MAX_HEIGHT}rem`
                : undefined,
              maxWidth: respectVideoAspectRatio
                ? `${SINGLE_VIDEO_MAX_WIDTH}rem`
                : undefined,
            }}
          />
        )}
      </div>

      {!overlay && (
        <div
          role="button"
          tabIndex={0}
          onClick={(event) => {
            event.stopPropagation();
            void togglePlayback();
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.stopPropagation();
            void togglePlayback();
          }}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute inset-0 flex cursor-pointer items-center justify-center focus:outline-none"
        >
          {!playing && (
            <span className="rounded-full bg-black/60 p-3 opacity-90 backdrop-blur-sm transition-opacity group-hover:opacity-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="h-7 w-7"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </div>
      )}

      {playing && !overlay && (
        <div className="absolute right-2 bottom-2 flex items-center gap-2">
          <button
            onClick={(event) => {
              event.stopPropagation();
              toggleMute();
            }}
            aria-label={muted ? "Unmute" : "Mute"}
            className="rounded-full bg-black/60 p-1.5 backdrop-blur-sm focus:outline-none"
          >
            {muted ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="h-4 w-4"
              >
                <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97V10.18l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zm-14.27-9L3 4.73 7.27 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.73 3zM12 4L9.91 6.09 12 8.18V4z" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="h-4 w-4"
              >
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            )}
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();

              if (onClick) {
                onClick(event);
                return;
              }

              const videoElement = elementRef.current;
              if (!videoElement) return;

              if (!document.fullscreenElement) {
                if (videoElement.requestFullscreen) {
                  videoElement.requestFullscreen().catch(() => {});
                } else if ("webkitRequestFullscreen" in videoElement) {
                  (
                    videoElement as HTMLVideoElement & {
                      webkitRequestFullscreen: () => void;
                    }
                  ).webkitRequestFullscreen();
                }
                return;
              }

              if (document.exitFullscreen) {
                document.exitFullscreen().catch(() => {});
              } else if ("webkitExitFullscreen" in document) {
                (
                  document as Document & {
                    webkitExitFullscreen: () => void;
                  }
                ).webkitExitFullscreen();
              }
            }}
            aria-label="Toggle Fullscreen"
            className="rounded-full bg-black/60 p-1.5 backdrop-blur-sm focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="white"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
              />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}