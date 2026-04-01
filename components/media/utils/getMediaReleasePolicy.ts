import { MediaKind, MediaVisibilityState } from "../core/types";

export function getMediaReleasePolicy(
  kind: MediaKind,
  visibilityState: MediaVisibilityState,
) {
  return kind === "video" && visibilityState === MediaVisibilityState.INACTIVE;
}
