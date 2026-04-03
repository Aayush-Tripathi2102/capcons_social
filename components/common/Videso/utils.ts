import { MediaVisibilityState } from "@/components/media/core/types";
export const SINGLE_VIDEO_MAX_WIDTH = 45;
export const SINGLE_VIDEO_MAX_HEIGHT = 32;
export const SINGLE_VIDEO_TALL_MAX_HEIGHT = 40;
export const SINGLE_VIDEO_PORTRAIT_MAX_HEIGHT = 36;
export const EMPTY_STYLE: React.CSSProperties = {};

export const MOBILE_BREAKPOINT = 768;
export const MOBILE_CENTER_TOLERANCE = 250;
export const DESKTOP_CENTER_TOLERANCE = 180;
export const MOBILE_HEIGHT_TOLERANCE_FACTOR = 0.6;
export const DESKTOP_HEIGHT_TOLERANCE_FACTOR = 0.35;

export { MediaVisibilityState as VideoPostVisibilityState };

export const VideoPostConfig: Record<
  MediaVisibilityState,
  { preload: string; src: boolean }
> = {
  [MediaVisibilityState.ACTIVE]: {
    preload: "none",
    src: true,
  },
  [MediaVisibilityState.INACTIVE]: {
    preload: "none",
    src: false,
  },
  [MediaVisibilityState.ADJACENT]: {
    preload: "metadata",
    src: true,
  },
};

export const getVideoVisiblityConfig = (state: MediaVisibilityState) => {
  return VideoPostConfig[state];
};

export const getGridClass = (videos: unknown[]) => {
  const count = videos.length;
  if (count === 1) return "flex justify-start";
  return "grid grid-cols-2 gap-0.5";
};

export const getItemClass = (index: number, videos: unknown[]) => {
  const count = videos.length;
  const isSingle = count === 1;

  const colSpanClass = "";
  let rowSpanClass = "";

  if (count === 3 && index === 0) {
    rowSpanClass = "row-span-2";
  }

  return `
      relative overflow-hidden
      ${!isSingle ? "cursor-zoom-in" : ""}
      ${colSpanClass}
      ${rowSpanClass}
      ${index > 3 ? "hidden" : ""}
    `.trim();
};

export const getAspectRatio = (index: number, videos: unknown[]) => {
  const count = videos.length;
  if (count === 1) return "auto";
  if (count === 2) return "3/4";
  if (count === 3) return index === 0 ? "3/4" : "3/2";
  return "1/1";
};

export const getSingleVideoMaxHeight = (aspectRatio: number | null) => {
  if (!aspectRatio) {
    return SINGLE_VIDEO_MAX_HEIGHT;
  }

  if (aspectRatio < 0.7) {
    return SINGLE_VIDEO_TALL_MAX_HEIGHT;
  }

  if (aspectRatio < 1) {
    return SINGLE_VIDEO_PORTRAIT_MAX_HEIGHT;
  }

  return SINGLE_VIDEO_MAX_HEIGHT;
};
