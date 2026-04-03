"use client";

import dynamic from "next/dynamic";
import type {
  ComponentProps,
  CSSProperties,
  MouseEventHandler,
  ReactElement,
  Ref,
} from "react";

export type VideoPlayerControlsVariant = "full" | "compact";

export interface VideoPlayerProps {
  src: string;
  className?: string;
  style?: CSSProperties;
  poster?: string | ReactElement | ((...args: unknown[]) => ReactElement | null);
  videoProps?: Omit<ComponentProps<"video">, "src">;
  videoRef?: Ref<HTMLVideoElement>;
  controlsVariant?: VideoPlayerControlsVariant;
  onExpand?: MouseEventHandler<HTMLButtonElement>;
}

const LazyVideoPlayerShell = dynamic(
  () => import("./VideoPlayerShell").then((mod) => mod.VideoPlayerShell),
  {
    ssr: false,
    loading: () => (
      <div className="relative flex min-h-72 w-full items-center justify-center overflow-hidden rounded-[2rem] bg-black">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_50%)]" />
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white/70" />
      </div>
    ),
  },
);

export function VideoPlayer(props: VideoPlayerProps) {
  return <LazyVideoPlayerShell {...props} />;
}
