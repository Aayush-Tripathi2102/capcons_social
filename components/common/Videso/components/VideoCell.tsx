"use client";
import React, { useRef, useState, useCallback } from "react";
import {
  EMPTY_STYLE,
  SINGLE_VIDEO_MAX_HEIGHT,
  SINGLE_VIDEO_MAX_WIDTH,
} from "../utils";
import { MediaVideo } from "../types";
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
}) {
  // ─────────────────────────────────────────────────────────────────────────
  // State
  // ─────────────────────────────────────────────────────────────────────────
  const videoRef = useRef<HTMLVideoElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const [inViewport, setInViewport] = useState(false);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [manualPause, setManualPause] = useState(false);

  const [videoDimensions, setVideoDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  // ─────────────────────────────────────────────────────────────────────────
  // Callback ref – attach IntersectionObserver to the wrapper div.
  // This avoids useEffect + separate ref overhead.
  // ─────────────────────────────────────────────────────────────────────────
  const wrapperRef = useCallback((el: HTMLDivElement | null) => {
    // Cleanup previous observer whenever the ref changes / unmounts
    observerRef.current?.disconnect();
    observerRef.current = null;

    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInViewport(entry?.isIntersecting ?? false);
      },
      {
        // Start loading slightly before the element enters the viewport
        rootMargin: "200px 0px",
        threshold: 0,
      },
    );

    observer.observe(el);
    observerRef.current = observer;
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // Derived – should we render the <video> element at all?
  //   • isThumbnail=true  → always show static image (grid cells / lightbox trigger)
  //   • isThumbnail=false → show video only when wrapper is in/near viewport
  // ─────────────────────────────────────────────────────────────────────────
  const shouldRenderVideo = !isThumbnail && inViewport;

  // ─────────────────────────────────────────────────────────────────────────
  // Aspect‑ratio helpers (only relevant for single-video mode)
  // ─────────────────────────────────────────────────────────────────────────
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

  // ─────────────────────────────────────────────────────────────────────────
  // Interaction handlers
  // ─────────────────────────────────────────────────────────────────────────
  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;

    if (vid.paused) {
      vid.play().catch(() => {});
      setManualPause(false);
    } else {
      vid.pause();
      if (autoPlayActive) setManualPause(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setMuted(videoRef.current.muted);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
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
        {/* ── Thumbnail (always shown as background / fallback) ── */}
        {video.thumbnail && (
          <img
            src={video.thumbnail}
            alt="video thumbnail"
            loading="lazy"
            className={`w-full h-full object-cover ${
              shouldRenderVideo && status === "loaded" ? "hidden" : "block"
            }`}
          />
        )}

        {/* ── Video element – only mounted when in/near viewport ── */}
        {shouldRenderVideo && (
          <>
            <video
              ref={videoRef}
              src={
                video.url.includes("#t=") ? video.url : `${video.url}#t=0.001`
              }
              poster={video.thumbnail ?? undefined}
              muted={muted}
              loop
              playsInline
              /**
               * preload="metadata": browser fetches just the first few kilobytes
               * to get duration/dimensions, then stops. No full download until play.
               */
              preload="metadata"
              autoPlay={autoPlayActive && !forcePause && !manualPause}
              className="w-full h-full object-cover transition-opacity duration-300"
              onLoadedData={() => setStatus("loaded")}
              onError={() => setStatus("error")}
              onLoadedMetadata={(e) => {
                // Restore saved playback position
                if (timeMapRef?.current[video.url]) {
                  e.currentTarget.currentTime = timeMapRef.current[video.url];
                }
                // Capture real dimensions for single-video aspect-ratio layout
                if (respectVideoAspectRatio) {
                  const { videoWidth, videoHeight } = e.currentTarget;
                  if (videoWidth && videoHeight) {
                    setVideoDimensions({
                      width: videoWidth,
                      height: videoHeight,
                    });
                  }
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

            {/* Loading skeleton – shown until video data is ready */}
            {status === "loading" && (
              <Skeleton className="absolute inset-0 w-full h-full pointer-events-none" />
            )}
          </>
        )}
      </div>

      {overlay}

      {/* ── Play / pause overlay (only in full video mode) ── */}
      {!isThumbnail && shouldRenderVideo && !overlay && (
        <div
          role="button"
          tabIndex={0}
          onClick={toggle}
          className="absolute inset-0 flex items-center justify-center cursor-pointer"
        >
          {!playing && (
            <span className="bg-black/60 rounded-full p-3 backdrop-blur-sm text-white">
              ▶
            </span>
          )}
        </div>
      )}

      {/* ── Mute toggle (only while playing in full video mode) ── */}
      {!isThumbnail && shouldRenderVideo && playing && !overlay && (
        <div className="absolute bottom-2 right-2 flex gap-2">
          <button
            onClick={toggleMute}
            className="bg-black/60 rounded-full p-1.5 text-white text-sm"
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      )}
    </div>
  );
}
