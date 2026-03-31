import { useEffect, useRef, useState } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { MediaVideo } from "./types";
import {
  MOBILE_BREAKPOINT,
  MOBILE_CENTER_TOLERANCE,
  DESKTOP_CENTER_TOLERANCE,
  MOBILE_HEIGHT_TOLERANCE_FACTOR,
  DESKTOP_HEIGHT_TOLERANCE_FACTOR,
  VideoPostVisibilityState,
} from "./utils";
import VideoCell from "./components/VideoCell";
import LightboxVideo from "./components/LightBoxVideo";
import { PlayIcon } from "lucide-react";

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
      let nextAutoPlayActive = false;

      if (rect.bottom > 0 && rect.top < viewportHeight) {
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

        nextAutoPlayActive =
          isCentered || isTopAnchoredFirstCard || isBottomAnchoredLastCard;
      }

      setAutoPlayActive(nextAutoPlayActive);
    };

    const requestMeasure = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(measure);
      }
    };

    const observer = new IntersectionObserver(
      () => {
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
    const visibilityState = visible
      ? VideoPostVisibilityState.INACTIVE
      : autoPlayActive
        ? VideoPostVisibilityState.ACTIVE
        : VideoPostVisibilityState.ADJACENT;

    return (
      <PhotoProvider
        onVisibleChange={(vis) => setVisible(vis)}
        onIndexChange={(index) => setActiveIndex(index)}
      >
        <div
          ref={singleVideoRef}
          className="mt-3 flex w-full justify-center overflow-hidden rounded-2xl border border-[#2f3336]/10 bg-black"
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
              key={videos[0].url}
              video={videos[0]}
              className="mx-auto w-fit max-w-full"
              forcePause={visible}
              respectVideoAspectRatio
              visibilityState={visibilityState}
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
            key={v.url}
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
              onClick={() => setActiveIndex(index)}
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
              <div className="size-8 rounded-full absolute z-1 top-1/2 bg-white left-1/2 -translate-x-1/2 -translate-y-1/2">
                <PlayIcon className="size-4" />
              </div>
              <VideoCell
                video={v}
                isThumbnail
                className="w-full h-full"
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
