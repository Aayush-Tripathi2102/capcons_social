import { MediaVisibilityState } from "../core/types";

export function getMediaVisibilityState({
  inView,
  isActive,
  disabled,
}: {
  inView: boolean;
  isActive?: boolean;
  disabled?: boolean;
}) {
  if (disabled || !inView) {
    return MediaVisibilityState.INACTIVE;
  }

  if (isActive) {
    return MediaVisibilityState.ACTIVE;
  }

  return MediaVisibilityState.ADJACENT;
}
