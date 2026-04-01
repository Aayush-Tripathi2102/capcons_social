import React, { memo, useState, useMemo, Dispatch } from "react";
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
} from "../utils";
import LightboxVideo from "./LightBoxVideo";

const VideoCell = dynamic(() => import("./VideoCell"), {
  loading: () => <Skeleton className="h-64 my-2 w-full" />,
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
}) {
  const [isLoaded, setLoaded] = useState(false);

  const itemClass = useMemo(() => getItemClass(index, videos), [index, videos]);
  const aspectRatio = useMemo(
    () => getAspectRatio(index, videos),
    [index, videos],
  );

  const style = useMemo(
    () => ({
      aspectRatio: isSingle ? (!isLoaded ? "4/3" : "auto") : aspectRatio,
      maxHeight: isSingle ? "30rem" : undefined,
      maxWidth: isSingle ? "100%" : undefined,
      width: isSingle ? (!isLoaded ? "100%" : "fit-content") : undefined,
    }),
    [isSingle, isLoaded, aspectRatio],
  );

  return (
    <PhotoView
      width={viewportWidth}
      height={viewportHeight}
      render={({ attrs }) => (
        <div
          {...attrs}
          className="w-full h-full flex items-center justify-center"
        >
          <LightboxVideo
            src={video.url}
            isActive={state.lightboxVisible && state.activeIndex === index}
          />
        </div>
      )}
    >
      <div
        className={`
          ${itemClass}
          ${isSingle ? "rounded-2xl border bg-black border-[#2f3336]/10 overflow-hidden" : ""}
        `}
        style={style}
        onClick={
          !isSingle
            ? (e) => {
                e.preventDefault();
                e.stopPropagation();
                dispatch({
                  type: "setActiveIndex",
                  payload: index,
                });
              }
            : undefined
        }
      >
        {isSingle ? (
          <VideoCell
            video={video}
            className="mx-auto h-full max-h-120 w-auto max-w-full object-contain"
            forcePause={state.lightboxVisible}
            respectVideoAspectRatio
            visibilityState={singleVisibilityState}
            onLoaded={() => setLoaded(true)}
          />
        ) : (
          <div className="relative block h-full w-full cursor-pointer border-0 bg-black p-0 text-left">
            <div className="absolute top-1/2 left-1/2 z-1 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white">
              <PlayIcon className="size-4 text-black" />
            </div>
            <VideoCell
              video={video}
              isThumbnail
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
    </PhotoView>
  );
});
