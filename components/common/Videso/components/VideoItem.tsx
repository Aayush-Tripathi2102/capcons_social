import React, {
  type Dispatch,
  forwardRef,
  memo,
  useMemo,
  useState,
} from "react";
import { PhotoView } from "react-photo-view";
import { PlayIcon } from "lucide-react";
import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";
import {
  initialVideoComponentState,
  videoComponentReducer,
} from "@/components/media/state/videoComponentReducer";
import { MediaVideo } from "../types";
import {
  VideoPostVisibilityState,
  getAspectRatio,
  getItemClass,
  getSingleVideoMaxHeight,
} from "../utils";
import LightboxVideo from "./LightBoxVideo";

const VideoCell = dynamic(() => import("./VideoCell"), {
  loading: () => <Skeleton className="my-2 h-64 w-full" />,
});

export const VideoItem = memo(function VideoItem({
  video,
  index,
  videos,
  isSingle,
  hasMore,
  viewportWidth,
  viewportHeight,
  state,
  dispatch,
  singleVisibilityState,
  variant = "feed",
}: {
  video: MediaVideo;
  index: number;
  videos: MediaVideo[];
  isSingle: boolean;
  hasMore: boolean;
  viewportWidth: number;
  viewportHeight: number;
  state: typeof initialVideoComponentState;
  dispatch: Dispatch<Parameters<typeof videoComponentReducer>[1]>;
  singleVisibilityState: VideoPostVisibilityState;
  variant?: "feed" | "message";
}) {
  return (
    <PhotoView
      width={viewportWidth}
      height={viewportHeight}
      render={({ attrs }) => (
        <div
          {...attrs}
          className="flex h-full w-full items-center justify-center"
        >
          <LightboxVideo
            src={video.url}
            isActive={state.lightboxVisible && state.activeIndex === index}
          />
        </div>
      )}
    >
      <VideoItemFrame
        video={video}
        index={index}
        videos={videos}
        isSingle={isSingle}
        hasMore={hasMore}
        state={state}
        dispatch={dispatch}
        singleVisibilityState={singleVisibilityState}
        variant={variant}
      />
    </PhotoView>
  );
});

const VideoItemFrame = forwardRef<
  HTMLDivElement,
  {
    video: MediaVideo;
    index: number;
    videos: MediaVideo[];
    isSingle: boolean;
    hasMore: boolean;
    state: typeof initialVideoComponentState;
    dispatch: Dispatch<Parameters<typeof videoComponentReducer>[1]>;
    singleVisibilityState: VideoPostVisibilityState;
    onClick?: React.MouseEventHandler<HTMLElement>;
    variant?: "feed" | "message";
  }
>(function VideoItemFrame(
  {
    video,
    index,
    videos,
    isSingle,
    hasMore,
    state,
    dispatch,
    singleVisibilityState,
    onClick,
    variant = "feed",
  },
  ref,
) {
  const [intrinsicAspectRatio, setIntrinsicAspectRatio] = useState<
    number | null
  >(null);

  const itemClass = useMemo(() => getItemClass(index, videos), [index, videos]);
  const aspectRatio = useMemo(
    () => getAspectRatio(index, videos),
    [index, videos],
  );
  const singleVideoMaxHeight = useMemo(
    () => (variant === "message" ? 28 : getSingleVideoMaxHeight(intrinsicAspectRatio)),
    [intrinsicAspectRatio, variant],
  );
  const style = useMemo(
    () => {
      return isSingle
        ? {
            aspectRatio: intrinsicAspectRatio ?? "4/3",
            width: variant === "message"
              ? intrinsicAspectRatio
                ? `max(14rem, min(20rem, calc(${singleVideoMaxHeight}rem * ${intrinsicAspectRatio})))`
                : "20rem"
              : intrinsicAspectRatio
                ? `calc(${singleVideoMaxHeight}rem * ${intrinsicAspectRatio})`
                : "100%",
            maxWidth: "100%",
            maxHeight: `${singleVideoMaxHeight}rem`,
          }
        : {
            aspectRatio,
          };
    },
    [aspectRatio, intrinsicAspectRatio, isSingle, singleVideoMaxHeight, variant],
  );

  const openLightbox: React.MouseEventHandler<HTMLElement> = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dispatch({
      type: "setActiveIndex",
      payload: index,
    });
    onClick?.(event);
  };

  return (
    <div
      ref={ref}
      className={`
        ${itemClass}
        ${isSingle ? "rounded-2xl overflow-hidden" : ""}
      `}
      style={style}
      onClick={!isSingle ? openLightbox : undefined}
    >
      {isSingle ? (
        <VideoCell
          video={video}
          className="mx-auto max-w-full"
          forcePause={state.lightboxVisible}
          maxHeightRem={singleVideoMaxHeight}
          respectVideoAspectRatio
          visibilityState={singleVisibilityState}
          onLoaded={({ width, height }) => {
            setIntrinsicAspectRatio(width / height);
          }}
          onClick={openLightbox}
        />
      ) : (
        <div className="relative block h-full w-full cursor-pointer border-none p-0 text-left">
          <div className="absolute top-1/2 left-1/2 z-1 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40">
            <PlayIcon className="size-8 fill-white text-white" />
          </div>
          <VideoCell
            video={video}
            isThumbnail={true}
            className="h-full w-full"
            overlay={
              hasMore && index === 3 ? (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/55">
                  <span className="text-2xl font-bold text-white">
                    +{videos.length - 4}
                  </span>
                </div>
              ) : undefined
            }
          />
        </div>
      )}
    </div>
  );
});

VideoItemFrame.displayName = "VideoItemFrame";
