export type MediaKind = "audio" | "video" | "image";

export enum MediaVisibilityState {
  ACTIVE = "active",
  INACTIVE = "inactive",
  ADJACENT = "adjacent",
}

export interface MediaSessionSnapshot {
  currentTime: number;
  muted: boolean;
  volume: number;
}

export interface RegisteredMediaHandle {
  instanceId: string;
  mediaId: string;
  kind: Exclude<MediaKind, "image">;
  element: HTMLMediaElement;
  release?: () => void;
}
