"use client";
import { useEffect, RefObject } from "react";
import { VideoPostVisibilityState } from "../utils";

type AutoPlayCallback = (active: boolean) => void;

class AutoPlayTracker {
  private elements = new Map<
    HTMLDivElement,
    { callback: AutoPlayCallback; active: boolean }
  >();
  private frameId = 0;

  register(element: HTMLDivElement, callback: AutoPlayCallback) {
    const existing = this.elements.get(element);
    this.elements.set(element, {
      callback,
      active: existing?.active ?? false,
    });
    this.requestMeasure();
  }

  unregister(element: HTMLDivElement) {
    this.elements.delete(element);
    this.requestMeasure();
  }

  private requestMeasure = () => {
    if (!this.frameId && typeof window !== "undefined") {
      this.frameId = window.requestAnimationFrame(this.measure);
    }
  };

  private measure = () => {
    this.frameId = 0;
    const viewportHeight = window.innerHeight;
    const viewportCenter = viewportHeight / 2;
    const scrollBottom = window.scrollY + viewportHeight;
    const documentHeight = document.documentElement.scrollHeight;
    const nearPageBottom = scrollBottom >= documentHeight - 96;

    let bestElement: HTMLDivElement | null = null;
    let minDistance = Infinity;
    let edgeFallbackElement: HTMLDivElement | null = null;
    let edgeFallbackDistance = Infinity;

    for (const [element] of this.elements.entries()) {
      const rect = element.getBoundingClientRect();
      if (!(rect.bottom > 0 && rect.top < viewportHeight)) {
        continue;
      }

      const elementCenter = rect.top + rect.height / 2;
      const distance = Math.abs(elementCenter - viewportCenter);
      const isTopAnchored =
        rect.top <= 96 && rect.bottom >= Math.min(viewportCenter, 320);
      const isBottomAnchored =
        nearPageBottom &&
        rect.bottom >= viewportHeight - 96 &&
        rect.top <= Math.max(viewportCenter, viewportHeight - 320);

      if (distance < minDistance) {
        minDistance = distance;
        bestElement = element;
      }

      if ((isTopAnchored || isBottomAnchored) && distance < edgeFallbackDistance) {
        edgeFallbackDistance = distance;
        edgeFallbackElement = element;
      }
    }

    const centerEligible =
      bestElement !== null && minDistance <= viewportHeight / 1.5;
    const activeElement = centerEligible ? bestElement : edgeFallbackElement;

    for (const [element, entry] of this.elements.entries()) {
      const nextActive = element === activeElement;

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
