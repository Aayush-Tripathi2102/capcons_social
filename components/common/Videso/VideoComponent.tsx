"use client"
import { useCallback, useReducer, useRef, useMemo } from "react";
import { PhotoProvider } from "react-photo-view";
import "react-photo-view/dist/react-photo-view.css";
import { useMediaVisibility } from "@/components/media/hooks/useMediaVisibility";
import {
  initialVideoComponentState,
  videoComponentReducer,
} from "@/components/media/state/videoComponentReducer";
import { MediaVideo } from "./types";
import { VideoPostVisibilityState, getGridClass } from "./utils";
import { useVideoAutoPlay } from "./hooks/useVideoAutoPlay";
import { VideoItem } from "./components/VideoItem";

export function VideoComponent({ videos }: { videos: MediaVideo[] }) {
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
      onVisibleChange={(visible) =>
        dispatch({
          type: "setLightboxVisible",
          payload: visible,
        })
      }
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
          mt-3
          ${!isSingle ? "overflow-hidden rounded-2xl border border-[#2f3336]" : ""}
          ${gridClass}
        `}
        style={{ contentVisibility: "auto", containIntrinsicSize: "30rem" }}
      >
        {videos.map((video, index) => (
          <VideoItem
            key={video.url}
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
          />
        ))}
      </div>
    </PhotoProvider>
  );
}
