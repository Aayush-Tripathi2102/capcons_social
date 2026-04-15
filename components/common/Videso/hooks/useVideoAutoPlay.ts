"use client";

import { useEffect, RefObject } from "react";
import { getAutoPlayCenterZone } from "@/components/media/utils/getAutoPlayCenterZone";
import {
  isPhotoViewSessionOpen,
  subscribeToPhotoViewSession,
} from "@/components/media/hooks/usePhotoViewScrollLock";
import { VideoPostVisibilityState } from "../utils";

type AutoPlayCallback = (active: boolean) => void;

const AUTO_PLAY_ENTER_ZONE_OVERLAP_RATIO = 0.15;
const AUTO_PLAY_ENTER_ZONE_MIN_OVERLAP_PX = 24;
const AUTO_PLAY_HOLD_ZONE_OVERLAP_RATIO = 0.1;
const AUTO_PLAY_HOLD_ZONE_MIN_OVERLAP_PX = 16;
const AUTO_PLAY_SWITCH_OVERLAP_ADVANTAGE_RATIO = 0.08;
const AUTO_PLAY_SWITCH_MIN_OVERLAP_ADVANTAGE_PX = 12;
const AUTO_PLAY_OVERLAP_TIE_TOLERANCE_RATIO = 0.04;
const AUTO_PLAY_OVERLAP_TIE_TOLERANCE_MIN_PX = 8;
const AUTO_PLAY_CENTER_DISTANCE_SWITCH_ADVANTAGE_PX = 24;

interface AutoPlayCandidate {
  element: HTMLDivElement;
  overlap: number;
  centerDistance: number;
}

function getOverlap(
  rect: DOMRect,
  regionTop: number,
  regionBottom: number,
) {
  return Math.max(
    0,
    Math.min(rect.bottom, regionBottom) - Math.max(rect.top, regionTop),
  );
}

function getZoneThreshold(
  zoneHeight: number,
  ratio: number,
  minimumPx: number,
) {
  return Math.min(zoneHeight, Math.max(minimumPx, zoneHeight * ratio));
}

function compareCandidates(
  first: AutoPlayCandidate,
  second: AutoPlayCandidate,
) {
  if (first.overlap !== second.overlap) {
    return second.overlap - first.overlap;
  }

  if (first.centerDistance !== second.centerDistance) {
    return first.centerDistance - second.centerDistance;
  }

  return 0;
}

function shouldSwitchCandidate({
  current,
  next,
  switchOverlapAdvantage,
  overlapTieTolerance,
}: {
  current: AutoPlayCandidate;
  next: AutoPlayCandidate;
  switchOverlapAdvantage: number;
  overlapTieTolerance: number;
}) {
  const overlapDelta = next.overlap - current.overlap;

  if (overlapDelta >= switchOverlapAdvantage) {
    return true;
  }

  return (
    Math.abs(overlapDelta) <= overlapTieTolerance &&
    next.centerDistance + AUTO_PLAY_CENTER_DISTANCE_SWITCH_ADVANTAGE_PX <=
      current.centerDistance
  );
}

class AutoPlayTracker {
  private elements = new Map<
    HTMLDivElement,
    { callback: AutoPlayCallback; active: boolean }
  >();
  private activeElement: HTMLDivElement | null = null;
  private photoViewOpen = false;
  private frameId = 0;

  constructor() {
    if (typeof window !== "undefined") {
      this.photoViewOpen = isPhotoViewSessionOpen();
      subscribeToPhotoViewSession(this.handlePhotoViewSessionChange);
    }
  }

  register(element: HTMLDivElement, callback: AutoPlayCallback) {
    const existing = this.elements.get(element);
    this.elements.set(element, {
      callback,
      active: existing?.active ?? false,
    });
    this.requestMeasure();
  }

  unregister(element: HTMLDivElement) {
    if (this.activeElement === element) {
      this.activeElement = null;
    }

    this.elements.delete(element);
    this.requestMeasure();
  }

  private requestMeasure = () => {
    if (!this.frameId && typeof window !== "undefined") {
      this.frameId = window.requestAnimationFrame(this.measure);
    }
  };

  private clearActiveElement = () => {
    this.activeElement = null;

    for (const entry of this.elements.values()) {
      if (!entry.active) {
        continue;
      }

      entry.active = false;
      entry.callback(false);
    }
  };

  private handlePhotoViewSessionChange = (open: boolean) => {
    this.photoViewOpen = open;

    if (open) {
      this.clearActiveElement();
      return;
    }

    this.requestMeasure();
  };

  private measure = () => {
    this.frameId = 0;

    if (this.photoViewOpen) {
      this.clearActiveElement();
      return;
    }

    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    const centerZone = getAutoPlayCenterZone(viewportHeight, viewportWidth);
    const enterOverlapThreshold = getZoneThreshold(
      centerZone.height,
      AUTO_PLAY_ENTER_ZONE_OVERLAP_RATIO,
      AUTO_PLAY_ENTER_ZONE_MIN_OVERLAP_PX,
    );
    const holdOverlapThreshold = getZoneThreshold(
      centerZone.height,
      AUTO_PLAY_HOLD_ZONE_OVERLAP_RATIO,
      AUTO_PLAY_HOLD_ZONE_MIN_OVERLAP_PX,
    );
    const switchOverlapAdvantage = getZoneThreshold(
      centerZone.height,
      AUTO_PLAY_SWITCH_OVERLAP_ADVANTAGE_RATIO,
      AUTO_PLAY_SWITCH_MIN_OVERLAP_ADVANTAGE_PX,
    );
    const overlapTieTolerance = getZoneThreshold(
      centerZone.height,
      AUTO_PLAY_OVERLAP_TIE_TOLERANCE_RATIO,
      AUTO_PLAY_OVERLAP_TIE_TOLERANCE_MIN_PX,
    );
    const candidates: AutoPlayCandidate[] = [];
    const metricsByElement = new Map<HTMLDivElement, AutoPlayCandidate>();

    for (const [element] of this.elements.entries()) {
      const rect = element.getBoundingClientRect();

      if (!(rect.bottom > 0 && rect.top < viewportHeight) || rect.height <= 0) {
        continue;
      }

      const overlap = getOverlap(rect, centerZone.top, centerZone.bottom);

      if (overlap <= 0) {
        continue;
      }

      const candidate = {
        element,
        overlap,
        centerDistance: Math.abs(rect.top + rect.height / 2 - centerZone.center),
      } satisfies AutoPlayCandidate;

      candidates.push(candidate);
      metricsByElement.set(element, candidate);
    }

    let bestCandidate: AutoPlayCandidate | null = null;

    for (const candidate of candidates) {
      if (candidate.overlap < enterOverlapThreshold) {
        continue;
      }

      if (!bestCandidate || compareCandidates(candidate, bestCandidate) < 0) {
        bestCandidate = candidate;
      }
    }

    const currentActiveElement =
      this.activeElement && this.elements.has(this.activeElement)
        ? this.activeElement
        : null;
    const currentCandidate = currentActiveElement
      ? metricsByElement.get(currentActiveElement) ?? null
      : null;

    let nextActiveElement = bestCandidate?.element ?? null;

    if (currentCandidate && currentCandidate.overlap >= holdOverlapThreshold) {
      if (!bestCandidate) {
        nextActiveElement = currentCandidate.element;
      } else if (
        currentCandidate.element !== bestCandidate.element &&
        !shouldSwitchCandidate({
          current: currentCandidate,
          next: bestCandidate,
          switchOverlapAdvantage,
          overlapTieTolerance,
        })
      ) {
        nextActiveElement = currentCandidate.element;
      }
    }

    this.activeElement = nextActiveElement;

    for (const [element, entry] of this.elements.entries()) {
      const nextActive = element === nextActiveElement;

      if (entry.active === nextActive) {
        continue;
      }

      entry.active = nextActive;
      entry.callback(nextActive);
    }
  };

  init() {
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", this.requestMeasure, { passive: true });
      window.addEventListener("resize", this.requestMeasure);
    }
  }
}

export const globalAutoPlayTracker = new AutoPlayTracker();
if (typeof window !== "undefined") {
  globalAutoPlayTracker.init();
}

interface UseVideoAutoPlayProps {
  videosCount: number;
  lightboxVisible: boolean;
  singleVideoVisibilityState: VideoPostVisibilityState;
  singleVideoElementRef: RefObject<HTMLDivElement | null>;
  setAutoPlayActive: (active: boolean) => void;
}

export function useVideoAutoPlay({
  videosCount,
  lightboxVisible,
  singleVideoVisibilityState,
  singleVideoElementRef,
  setAutoPlayActive,
}: UseVideoAutoPlayProps) {
  useEffect(() => {
    if (videosCount !== 1) return;
    const element = singleVideoElementRef.current;

    if (
      !element ||
      lightboxVisible ||
      singleVideoVisibilityState === VideoPostVisibilityState.INACTIVE
    ) {
      setAutoPlayActive(false);
      return;
    }

    globalAutoPlayTracker.register(element, setAutoPlayActive);

    return () => {
      globalAutoPlayTracker.unregister(element);
    };
  }, [
    singleVideoVisibilityState,
    lightboxVisible,
    videosCount,
    setAutoPlayActive,
    singleVideoElementRef,
  ]);
}
