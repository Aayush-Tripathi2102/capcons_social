"use client"
import { useCallback, useEffect, useId, useMemo, useReducer, useRef } from "react";
import { PhotoProvider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { useMediaVisibility } from "@/components/media/hooks/useMediaVisibility";
import {
  releasePhotoViewSessionOwner,
  syncPhotoViewSession,
} from "@/components/media/hooks/usePhotoViewScrollLock";
import {
  initialVideoComponentState,
  videoComponentReducer,
} from "@/components/media/state/videoComponentReducer";
import { MediaVideo } from "./types";
import { VideoPostVisibilityState, getGridClass } from "./utils";
import { useVideoAutoPlay } from "./hooks/useVideoAutoPlay";
import { VideoItem } from "./components/VideoItem";

export function VideoComponent({
  videos,
  variant = "feed",
}: {
  videos: MediaVideo[];
  variant?: "feed" | "message";
}) {
  const photoViewOwnerId = useId();
  const [state, dispatch] = useReducer(
    videoComponentReducer,
    initialVideoComponentState,
  );
  const singleVideoElementRef = useRef<HTMLDivElement | null>(null);
  const {
    ref: observeSingleVideo,
    visibilityState: singleVideoVisibilityState,
  } = useMediaVisibility();

  const setSingleVideoRef = useCallback(
    (node: HTMLDivElement | null) => {
      singleVideoElementRef.current = node;
      observeSingleVideo(node);
    },
    [observeSingleVideo],
  );

  useVideoAutoPlay({
    videosCount: videos.length,
    lightboxVisible: state.lightboxVisible,
    singleVideoVisibilityState,
    singleVideoElementRef,
    setAutoPlayActive: useCallback(
      (active: boolean) => dispatch({ type: "setAutoPlayActive", payload: active }),
      [dispatch]
    ),
  });

  const handlePhotoViewVisibleChange = useCallback(
    (visible: boolean) => {
      syncPhotoViewSession(photoViewOwnerId, visible);
      dispatch({
        type: "setLightboxVisible",
        payload: visible,
      });
    },
    [photoViewOwnerId],
  );

  useEffect(() => {
    return () => {
      releasePhotoViewSessionOwner(photoViewOwnerId);
    };
  }, [photoViewOwnerId]);

  const gridClass = useMemo(() => getGridClass(videos), [videos]);

  if (!videos?.length) return null;

  const count = videos.length;
  const isSingle = count === 1;
  const hasMore = count > 4;

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1920;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 1080;

  const getSingleVisibilityState = () => {
    if (!isSingle) return VideoPostVisibilityState.INACTIVE;
    return state.lightboxVisible
      ? VideoPostVisibilityState.INACTIVE
      : state.autoPlayActive
        ? VideoPostVisibilityState.ACTIVE
        : singleVideoVisibilityState;
  };

  return (
    <PhotoProvider
      onVisibleChange={handlePhotoViewVisibleChange}
      onIndexChange={(index) =>
        dispatch({
          type: "setActiveIndex",
          payload: index,
        })
      }
    >
      <div
        ref={isSingle ? setSingleVideoRef : undefined}
        className={`
          ${variant === "feed" ? "mt-3 w-full" : "mt-1"}
          ${!isSingle && variant === "message" ? "overflow-hidden bg-background [&>div]:bg-black dark:[&>div]:bg-muted rounded-2xl border border-border w-[16rem] sm:w-[20rem] max-w-full" : ""}
          ${!isSingle && variant === "feed" ? "overflow-hidden bg-background [&>div]:bg-black dark:[&>div]:bg-muted rounded-2xl border border-border max-w-full" : ""}
          ${gridClass}
        `}
      >
        {videos.map((video, index) => (
          <VideoItem
            key={`${video.url} ${index}`}
            video={video}
            index={index}
            videos={videos}
            isSingle={isSingle}
            hasMore={hasMore}
            viewportWidth={viewportWidth}
            viewportHeight={viewportHeight}
            state={state}
            dispatch={dispatch}
            singleVisibilityState={getSingleVisibilityState()}
            variant={variant}
          />
        ))}
      </div>
    </PhotoProvider>
  );
}
