"use client";

import { useMemo } from "react";
import { useInView } from "react-intersection-observer";
import { MediaVisibilityState } from "../core/types";
import { getMediaVisibilityState } from "../utils/getMediaVisibilityState";

export const MEDIA_VISIBILITY_OBSERVER_OPTIONS = {
  rootMargin: "300px 0px",
  threshold: 0,
} as const;

export function useMediaVisibility({
  active = false,
  disabled = false,
}: {
  active?: boolean;
  disabled?: boolean;
} = {}) {
  const { ref, inView, entry } = useInView({
    ...MEDIA_VISIBILITY_OBSERVER_OPTIONS,
    skip: disabled,
    fallbackInView: false,
  });

  const visibilityState = useMemo(
    () =>
      getMediaVisibilityState({
        inView,
        isActive: active,
        disabled,
      }),
    [active, disabled, inView],
  );

  return {
    ref,
    inView,
    entry,
    visibilityState: visibilityState as MediaVisibilityState,
  };
}
