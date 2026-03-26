import { useEffect, useRef, useState } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { Skeleton } from "@/components/ui/skeleton";

export interface MediaVideo {
  url: string;
  thumbnail?: string;
}

const SINGLE_VIDEO_MAX_WIDTH = 720;
const SINGLE_VIDEO_MAX_HEIGHT = 512;
const EMPTY_STYLE: React.CSSProperties = {};

const MOBILE_BREAKPOINT = 768;
const MOBILE_CENTER_TOLERANCE = 250;
const DESKTOP_CENTER_TOLERANCE = 180;
const MOBILE_HEIGHT_TOLERANCE_FACTOR = 0.6;
const DESKTOP_HEIGHT_TOLERANCE_FACTOR = 0.35;

function LightboxVideo({ src, isActive, timeMapRef }: { src: string; isActive: boolean; timeMapRef?: React.MutableRefObject<Record<string, number>> }) {
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = ref.current;
    if (!vid) return;

    if (isActive) {
      if (timeMapRef && timeMapRef.current[src] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[src];
      }
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, src, timeMapRef]);

  return (
    <div
      className="w-full h-full flex items-center justify-center relative inner-lightbox-video"
      onDoubleClick={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      {loading && isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      )}
      <video
        ref={ref}
        src={src}
        controls
        autoPlay={false}
        playsInline
        preload="metadata"
        className="max-w-[100vw] max-h-[100vh] object-contain"
        onCanPlay={() => setLoading(false)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => setLoading(false)}
        onLoadedMetadata={(e) => {
          if (timeMapRef && timeMapRef.current[src] && isActive) {
            e.currentTarget.currentTime = timeMapRef.current[src];
          }
        }}
        onTimeUpdate={(e) => {
          if (timeMapRef && isActive) {
            timeMapRef.current[src] = e.currentTarget.currentTime;
          }
        }}
        onClick={(e) => e.stopPropagation()} // Prevent closing lightbox when clicking video
      />
    </div>
  );
}

function VideoCell({
  video,
  overlay,
  className = "",
  style = EMPTY_STYLE,
  isThumbnail = false,
  onClick,
  forcePause = false,
  respectVideoAspectRatio = false,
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
  const ref = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const manualPauseWhileActiveRef = useRef(false);
  const [videoDimensions, setVideoDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (forcePause && ref.current && !ref.current.paused) {
      ref.current.pause();
    }
  }, [forcePause]);

  useEffect(() => {
    manualPauseWhileActiveRef.current = false;
  }, [video.url]);

  useEffect(() => {
    const vid = ref.current;
    if (!vid) return;

    let isEffectActive = true;

    if (isThumbnail) {
      vid.pause();
      vid.currentTime = 0.001;
      return () => { isEffectActive = false; };
    }

    if (forcePause || !autoPlayActive) {
      vid.pause();
      return () => { isEffectActive = false; };
    }

    if (manualPauseWhileActiveRef.current) {
      if (timeMapRef && timeMapRef.current[video.url] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[video.url];
      }
      return () => { isEffectActive = false; };
    }

    const tryAutoPlay = async () => {
      if (timeMapRef && timeMapRef.current[video.url] && vid.readyState >= 1) {
        vid.currentTime = timeMapRef.current[video.url];
      }
      try {
        vid.muted = false;
        await vid.play();
      } catch (err: unknown) {
        if (!isEffectActive || (err instanceof Error && err.name === 'AbortError')) return;
        vid.muted = true;
        try {
          if (isEffectActive) await vid.play();
        } catch {}
      }
    };

    void tryAutoPlay();

    return () => {
      isEffectActive = false;
    };
  }, [autoPlayActive, forcePause, isThumbnail, video.url, timeMapRef]);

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
    ? {
        ...style,
        aspectRatio,
        maxWidth: singleVideoMaxWidth,
      }
    : style;

  const toggle = (e: React.MouseEvent) => {
    if (isThumbnail) return;
    e.stopPropagation();
    const vid = ref.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      manualPauseWhileActiveRef.current = false;
    } else {
      vid.pause();
      if (autoPlayActive) {
        manualPauseWhileActiveRef.current = true;
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!ref.current) return;
    ref.current.muted = !ref.current.muted;
    setMuted(ref.current.muted);
  };

  return (
    <div
      className={`relative overflow-hidden bg-black group ${className} ${isThumbnail ? "cursor-zoom-in" : ""}`}
      style={style}
    >
      <div
        className={
          respectVideoAspectRatio ? "w-full max-w-full" : "aspect-square"
        }
        style={frameStyle}
      >
        <video
          ref={ref}
          src={video.url.includes("#t=") ? video.url : `${video.url}#t=0.001`}
          poster={video.thumbnail ?? undefined}
          muted={muted}
          loop
          autoPlay={false}
          playsInline
          preload="metadata"
          className="w-full h-full object-cover transition-all duration-300"
          onLoadedData={() => setStatus("loaded")}
          onError={() => setStatus("error")}
          onLoadedMetadata={(event) => {
            if (timeMapRef && timeMapRef.current[video.url]) {
              event.currentTarget.currentTime = timeMapRef.current[video.url];
            }
            if (!respectVideoAspectRatio) return;

            const { videoWidth, videoHeight } = event.currentTarget;
            if (!videoWidth || !videoHeight) return;

            setVideoDimensions({
              width: videoWidth,
              height: videoHeight,
            });
          }}
          onPlay={(e) => {
            if (isThumbnail) {
              e.currentTarget.pause();
            } else {
              setPlaying(true);
            }
          }}
          onPause={() => !isThumbnail && setPlaying(false)}
          onTimeUpdate={(e) => {
            if (timeMapRef && !isThumbnail && !forcePause) {
              timeMapRef.current[video.url] = e.currentTarget.currentTime;
            }
          }}
          onVolumeChange={(event) => {
            if (!isThumbnail) {
              setMuted(event.currentTarget.muted);
            }
          }}
        />
        {status === "loading" && (
          <Skeleton className="absolute inset-0 w-full h-full pointer-events-none" />
        )}
      </div>

      {overlay}

      {!overlay && (
        <div
          role={isThumbnail ? undefined : "button"}
          tabIndex={isThumbnail ? undefined : 0}
          onClick={toggle}
          onKeyDown={
            isThumbnail
              ? undefined
              : (e) => {
                  if (e.key === "Enter" || e.key === " ")
                    toggle(e as unknown as React.MouseEvent);
                }
          }
          aria-label={isThumbnail ? undefined : playing ? "Pause" : "Play"}
          className={`absolute inset-0 flex items-center justify-center focus:outline-none ${isThumbnail ? "pointer-events-none" : "cursor-pointer"}`}
        >
          {!playing && (
            <span
              className={`bg-black/60 rounded-full p-3 backdrop-blur-sm transition-opacity opacity-90 ${isThumbnail ? "" : "group-hover:opacity-100"}`}
            >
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

      {playing && !overlay && !isThumbnail && (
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

              const vid = ref.current;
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
              } else {
                if (document.exitFullscreen) {
                  document.exitFullscreen().catch(() => {});
                } else if ("webkitExitFullscreen" in document) {
                  (
                    document as Document & { webkitExitFullscreen: () => void }
                  ).webkitExitFullscreen();
                }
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

export function VideoComponent({ videos }: { videos: MediaVideo[] }) {
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const singleVideoRef = useRef<HTMLDivElement>(null);
  const [autoPlayActive, setAutoPlayActive] = useState(false);
  const timeMapRef = useRef<Record<string, number>>({});

  useEffect(() => {
    if (videos.length !== 1) return;

    const element = singleVideoRef.current;
    if (!element) return;

    let frameId = 0;

    const measure = () => {
      frameId = 0;

      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      if (rect.bottom <= 0 || rect.top >= viewportHeight) {
        setAutoPlayActive(false);
        return;
      }

      const viewportCenter = viewportHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const isMobile = window.innerWidth < MOBILE_BREAKPOINT;
      const baseTolerance = isMobile
        ? MOBILE_CENTER_TOLERANCE
        : DESKTOP_CENTER_TOLERANCE;
      const heightFactor = isMobile
        ? MOBILE_HEIGHT_TOLERANCE_FACTOR
        : DESKTOP_HEIGHT_TOLERANCE_FACTOR;
      const centerTolerance = Math.min(
        baseTolerance,
        rect.height * heightFactor,
      );
      const isCentered =
        Math.abs(elementCenter - viewportCenter) <= centerTolerance;
      const nearPageBottom =
        window.scrollY + viewportHeight >=
        document.documentElement.scrollHeight - 96;
      const isTopAnchoredFirstCard =
        rect.top <= 96 && rect.bottom >= Math.min(viewportCenter, 320);
      const isBottomAnchoredLastCard =
        nearPageBottom &&
        rect.bottom >= viewportHeight - 96 &&
        rect.top <= Math.max(viewportCenter, viewportHeight - 320);

      setAutoPlayActive(
        isCentered || isTopAnchoredFirstCard || isBottomAnchoredLastCard,
      );
    };

    const requestMeasure = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(measure);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          setAutoPlayActive(false);
          return;
        }

        requestMeasure();
      },
      {
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    observer.observe(element);
    requestMeasure();
    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", requestMeasure);
      window.removeEventListener("resize", requestMeasure);
      if (frameId) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [videos.length]);

  if (!videos?.length) return null;

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1920;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 1080;

  if (videos.length === 1) {
    return (
      <PhotoProvider
        onVisibleChange={(vis) => setVisible(vis)}
        onIndexChange={(index) => setActiveIndex(index)}
      >
        <div
          ref={singleVideoRef}
          className="mt-3 w-fit max-w-full overflow-hidden rounded-2xl border border-[#2f3336]/10 bg-black"
        >
          <PhotoView
            width={viewportWidth}
            height={viewportHeight}
            render={({ attrs }) => (
              <div
                {...attrs}
                className="w-full h-full flex items-center justify-center"
              >
                <LightboxVideo
                  src={videos[0].url}
                  isActive={visible && activeIndex === 0}
                  timeMapRef={timeMapRef}
                />
              </div>
            )}
          >
            <VideoCell
              video={videos[0]}
              className="w-full"
              forcePause={visible}
              respectVideoAspectRatio
              autoPlayActive={autoPlayActive && !visible}
              timeMapRef={timeMapRef}
            />
          </PhotoView>
        </div>
      </PhotoProvider>
    );
  }

  const count = Math.min(videos.length, 4);
  const hasMore = videos.length > 4;

  const gridClass =
    count === 2 ? "grid-cols-2" : count === 3 ? "grid-cols-2" : "grid-cols-2";

  return (
    <PhotoProvider
      onVisibleChange={(vis) => setVisible(vis)}
      onIndexChange={(index) => setActiveIndex(index)}
    >
      <div
        className={`mt-3 grid ${gridClass} gap-[2px] rounded-2xl overflow-hidden border border-[#2f3336]`}
      >
        {videos.map((v, index) => (
          <PhotoView
            key={index}
            width={viewportWidth}
            height={viewportHeight}
            render={({ attrs }) => (
              <div
                {...attrs}
                className="w-full h-full flex items-center justify-center"
              >
                <LightboxVideo
                  src={v.url}
                  isActive={visible && activeIndex === index}
                  timeMapRef={timeMapRef}
                />
              </div>
            )}
          >
            <button
              type="button"
              onClick={() => setActiveIndex(index)} // Trigger setting correct index before opening
              className={`relative bg-black ${
                count === 3 && index === 0 ? "row-span-2" : ""
              } ${index > 3 ? "hidden" : ""} block w-full cursor-zoom-in border-0 p-0 text-left`}
              style={{
                aspectRatio:
                  count === 2
                    ? "1/1"
                    : count === 3 && index === 0
                      ? "auto"
                      : "1/1",
                minHeight: count === 3 && index === 0 ? "240px" : undefined,
              }}
            >
              <VideoCell
                video={v}
                isThumbnail
                className="w-full h-full"
                autoPlayActive={autoPlayActive && !visible}
                timeMapRef={timeMapRef}
                overlay={
                  hasMore && index === 3 ? (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center pointer-events-none">
                      <span className="text-white font-bold text-2xl">
                        +{videos.length - 4}
                      </span>
                    </div>
                  ) : undefined
                }
              />
            </button>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  );
}
