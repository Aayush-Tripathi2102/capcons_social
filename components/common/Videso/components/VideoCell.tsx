import React from "react";
import { useMediaVisibility } from "@/components/media/hooks/useMediaVisibility";
import { useInView } from "react-intersection-observer";
import { MediaVideo } from "../types";
import {
  EMPTY_STYLE,
  SINGLE_VIDEO_MAX_HEIGHT,
  VideoPostVisibilityState,
  getVideoVisiblityConfig,
} from "../utils";
import { InlineVideoLayer } from "./InlineVideoLayer";

export default function VideoCell({
  video,
  overlay,
  className = "",
  style = EMPTY_STYLE,
  isThumbnail = false,
  onClick,
  forcePause = false,
  maxHeightRem = SINGLE_VIDEO_MAX_HEIGHT,
  respectVideoAspectRatio = false,
  visibilityState,
  onLoaded,
}: {
  video: MediaVideo;
  overlay?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  isThumbnail?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  forcePause?: boolean;
  maxHeightRem?: number;
  respectVideoAspectRatio?: boolean;
  visibilityState?: VideoPostVisibilityState;
  onLoaded?: (metadata: { width: number; height: number }) => void;
}) {
  const { ref: visibilityRef, inView } = useMediaVisibility({
    active: true,
    disabled: isThumbnail || visibilityState !== undefined,
  });

  const { ref: autoPlayRef, inView: isFullyInView } = useInView({
    threshold: 0.5,
    fallbackInView: false,
    skip: forcePause || isThumbnail || visibilityState !== undefined,
  });

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      visibilityRef(node);
      autoPlayRef(node);
    },
    [visibilityRef, autoPlayRef],
  );

  const localVisibilityState =
    visibilityState !== undefined
      ? visibilityState
      : forcePause || isThumbnail
        ? VideoPostVisibilityState.INACTIVE
        : isFullyInView
          ? VideoPostVisibilityState.ACTIVE
          : inView
            ? VideoPostVisibilityState.ADJACENT
            : VideoPostVisibilityState.INACTIVE;

  const visibilityConfig = getVideoVisiblityConfig(localVisibilityState);
  const shouldRenderVideo = !isThumbnail;
  const frameStyle = respectVideoAspectRatio
    ? {
        ...style,
        maxHeight: `${maxHeightRem}rem`,
      }
    : style;
  const mediaClassName = respectVideoAspectRatio
    ? "mx-auto h-auto w-full max-w-full object-contain"
    : "h-full w-full object-cover";
  const wrapperClassName = respectVideoAspectRatio
    ? "group relative mx-auto overflow-hidden max-w-full"
    : "group relative w-full overflow-hidden";

  return (
    <div
      ref={setRefs}
      className={`${wrapperClassName} ${className} ${
        isThumbnail ? "cursor-zoom-in" : ""
      }`}
      style={style}
    >
      <div
        className={
          respectVideoAspectRatio
            ? "mx-auto w-full max-w-full"
            : "h-full w-full"
        }
        style={frameStyle}
      >

        {shouldRenderVideo && (
          <InlineVideoLayer
            video={video}
            mediaClassName={mediaClassName}
            onClick={onClick}
            maxHeightRem={maxHeightRem}
            preload={visibilityConfig.preload}
            respectVideoAspectRatio={respectVideoAspectRatio}
            visibilityState={localVisibilityState}
            onLoaded={onLoaded}
          />
        )}
      </div>

      {overlay}
    </div>
  );
}
