"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  EMPTY_STYLE,
  SINGLE_VIDEO_MAX_HEIGHT,
  SINGLE_VIDEO_MAX_WIDTH,
} from "../utils";
import { MediaVideo } from "../types";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export default function VideoCell({
  video,
  overlay,
  className = "",
  style = EMPTY_STYLE,
  /**
   * isThumbnail = true → always render as a static thumbnail image (grid cells
   * that open a lightbox; we never want to load video bytes here).
   */
  isThumbnail = false,
  onClick,
  forcePause = false,
  respectVideoAspectRatio = false,
  /**
   * autoPlayActive – parent signals the video should play (it is centred in
   * the viewport). Ignored when isThumbnail=true.
   */
  autoPlayActive = false,
  timeMapRef,
  onMetadataLoaded,
}: {
  video: MediaVideo;
  overlay?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isThumbnail?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  forcePause?: boolean;
  respectVideoAspectRatio?: boolean;
  autoPlayActive?: boolean;
  timeMapRef?: React.MutableRefObject<Record<string, number>>;
  /** Fired once the video's real dimensions are known from metadata */
  onMetadataLoaded?: (width: number, height: number) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const [inViewport, setInViewport] = useState(false);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const manualPauseRef = useRef(false);

  const [videoDimensions, setVideoDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const wrapperRef = useCallback((el: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;

    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          setPlaying(false);
        }
        setInViewport(entry?.isIntersecting ?? false);
      },
      {
        rootMargin: "200px 0px",
        threshold: 0,
      },
    );

    observer.observe(el);
    observerRef.current = observer;
  }, []);

  const shouldRenderVideo = !isThumbnail && inViewport;

  const aspectRatio = videoDimensions
    ? `${videoDimensions.width} / ${videoDimensions.height}`
    : "16 / 9";

  const singleVideoMaxWidth = videoDimensions
    ? `${Math.min(
        SINGLE_VIDEO_MAX_WIDTH,
        (videoDimensions.width / videoDimensions.height) *
          SINGLE_VIDEO_MAX_HEIGHT,
      )}px`
    : `${SINGLE_VIDEO_MAX_WIDTH}px`;

  const frameStyle = respectVideoAspectRatio
    ? { ...style, aspectRatio, maxWidth: singleVideoMaxWidth }
    : style;

  useEffect(() => {
    manualPauseRef.current = false;
  }, [video.url]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !shouldRenderVideo) return;

    let isEffectActive = true;

    if (forcePause || !autoPlayActive) {
      vid.pause();
      return () => {
        isEffectActive = false;
      };
    }

    if (manualPauseRef.current) {
      if (timeMapRef?.current[video.url] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[video.url];
      }
      return () => {
        isEffectActive = false;
      };
    }

    const tryAutoPlay = async () => {
      if (timeMapRef?.current[video.url] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[video.url];
      }

      try {
        vid.muted = false;
        setMuted(false);
        await vid.play();
      } catch (err: unknown) {
        if (
          !isEffectActive ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }

        vid.muted = true;
        setMuted(true);

        try {
          if (isEffectActive) {
            await vid.play();
          }
        } catch {}
      }
    };

    void tryAutoPlay();

    return () => {
      isEffectActive = false;
    };
  }, [autoPlayActive, forcePause, shouldRenderVideo, timeMapRef, video.url]);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;

    if (vid.paused) {
      vid.play().catch(() => {});
      manualPauseRef.current = false;
    } else {
      vid.pause();
      if (autoPlayActive) {
        manualPauseRef.current = true;
      }
    }
  };

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    togglePlayback();
  };

  const handleToggleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    togglePlayback();
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative overflow-hidden bg-black group ${className} ${
        isThumbnail ? "cursor-zoom-in" : ""
      }`}
      style={style}
    >
      <div
        className={
          respectVideoAspectRatio ? "w-full max-w-full" : "w-full h-full"
        }
        style={frameStyle}
      >
        {video.thumbnail && (
          <Image
            src={video.thumbnail}
            alt="video thumbnail"
            loading="lazy"
            width={videoDimensions?.width}
            height={videoDimensions?.height}
            className={`w-full h-full object-cover ${
              shouldRenderVideo && status === "loaded" ? "hidden" : "block"
            }`}
          />
        )}

        {shouldRenderVideo && (
          <div
            className="w-full overflow-hidden"
            style={{
              // Default 16:9 before metadata; updates to real ratio after onLoadedMetadata.
              // `transition` lets the container resize smoothly instead of snapping.
              aspectRatio,
              maxHeight: "30rem", // ~480px cap for very tall portrait videos
              maxWidth: "100%",
              transition: "aspect-ratio 200ms ease",
            }}
          >
            <video
              ref={videoRef}
              src={
                video.url.includes("#t=") ? video.url : `${video.url}#t=0.001`
              }
              poster={video.thumbnail ?? undefined}
              muted={muted}
              loop
              playsInline
              preload=""
              className="w-full h-full object-cover transition-opacity duration-300"
              onLoadStart={() => {
                setStatus("loading");
                setPlaying(false);
              }}
              onLoadedData={() => setStatus("loaded")}
              onError={() => setStatus("error")}
              onLoadedMetadata={(e) => {
                if (timeMapRef?.current[video.url]) {
                  e.currentTarget.currentTime = timeMapRef.current[video.url];
                }
                const { videoWidth, videoHeight } = e.currentTarget;
                if (videoWidth && videoHeight) {
                  if (respectVideoAspectRatio) {
                    setVideoDimensions({ width: videoWidth, height: videoHeight });
                  }
                  onMetadataLoaded?.(videoWidth, videoHeight);
                }
              }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => {
                if (timeMapRef && !forcePause) {
                  timeMapRef.current[video.url] = e.currentTarget.currentTime;
                }
              }}
              onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            />

            {status === "loading" && (
              <Skeleton className="absolute inset-0 w-full h-full pointer-events-none" />
            )}
          </div>
        )}
      </div>

      {overlay}

      {!isThumbnail && shouldRenderVideo && !overlay && (
        <div
          role="button"
          tabIndex={0}
          onClick={toggle}
          onKeyDown={handleToggleKeyDown}
          aria-label={playing ? "Pause" : "Play"}
          className="absolute inset-0 flex items-center justify-center cursor-pointer focus:outline-none"
        >
          {!playing && (
            <span className="bg-black/60 rounded-full p-3 backdrop-blur-sm transition-opacity opacity-90 group-hover:opacity-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-7 h-7"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          )}
        </div>
      )}

      {!isThumbnail && shouldRenderVideo && playing && !overlay && (
        <div className="absolute bottom-2 right-2 flex items-center gap-2">
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            className="bg-black/60 rounded-full p-1.5 backdrop-blur-sm focus:outline-none"
          >
            {muted ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-4 h-4"
              >
                <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97V10.18l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.796 8.796 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zm-14.27-9L3 4.73 7.27 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.73 3zM12 4L9.91 6.09 12 8.18V4z" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="white"
                className="w-4 h-4"
              >
                <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
              </svg>
            )}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();

              if (onClick) {
                onClick(e);
                return;
              }

              const vid = videoRef.current;
              if (!vid) return;

              if (!document.fullscreenElement) {
                if (vid.requestFullscreen) {
                  vid.requestFullscreen().catch(() => {});
                } else if ("webkitRequestFullscreen" in vid) {
                  (
                    vid as HTMLVideoElement & {
                      webkitRequestFullscreen: () => void;
                    }
                  ).webkitRequestFullscreen();
                }
              } else if (document.exitFullscreen) {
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
            className="bg-black/60 rounded-full p-1.5 backdrop-blur-sm focus:outline-none"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="white"
              className="w-4 h-4"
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
    </div>
  );
}
