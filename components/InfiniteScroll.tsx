"use client";
import React from "react";
import { elementScroll, useVirtualizer } from "@tanstack/react-virtual";
import type { VirtualizerOptions } from "@tanstack/react-virtual";

// ─── Easing ───────────────────────────────────────────────────────────────────
function easeInOutQuint(t: number) {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 + 16 * --t * t * t * t * t;
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface InfiniteVirtualListProps<T> {
  items: T[];
  estimateSize?: number;
  overscan?: number;
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  renderItem: (item: T, index: number) => React.ReactNode;
  loader?: React.ReactNode;
  /** className applied to the outer scroll container */
  className?: string;
  /** inline style for the outer scroll container */
  style?: React.CSSProperties;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function InfiniteScroll<T>({
  items,
  estimateSize = 120,
  overscan = 1,
  hasMore,
  isLoading,
  onLoadMore,
  renderItem,
  loader,
  className,
  style,
}: InfiniteVirtualListProps<T>) {
  const parentRef = React.useRef<HTMLDivElement>(null);
  const scrollingRef = React.useRef<number>(0);

  // ── smooth scrollToFn ──────────────────────────────────────────────────────
  const scrollToFn: VirtualizerOptions<HTMLDivElement, Element>["scrollToFn"] =
    React.useCallback((offset, canSmooth, instance) => {
      const duration = 1000;
      const start = parentRef.current?.scrollTop ?? 0;
      const startTime = (scrollingRef.current = Date.now());

      const run = () => {
        if (scrollingRef.current !== startTime) return;
        const elapsed = Date.now() - startTime;
        const progress = easeInOutQuint(Math.min(elapsed / duration, 1));
        const interpolated = start + (offset - start) * progress;

        elementScroll(interpolated, canSmooth, instance);

        if (elapsed < duration) requestAnimationFrame(run);
      };

      requestAnimationFrame(run);
    }, []);

  // ── virtualizer ────────────────────────────────────────────────────────────
  // +1 slot for the sentinel / loader row when there are more pages
  const count = hasMore ? items.length + 1 : items.length;

  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize,
    overscan,
    scrollToFn,
    // debug: true,
    enabled: true,
    // observeElementRect:()=>{},
    measureElement: (el) => el?.getBoundingClientRect().height ?? estimateSize,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // ── callback ref sentinel ─────────────────────────────────────────────────
  const observerRef = React.useRef<IntersectionObserver | null>(null);

  const sentinelRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      observerRef.current?.disconnect();
      if (!node) return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && hasMore && !isLoading) onLoadMore();
        },
        { threshold: 0.1 },
      );

      observerRef.current.observe(node);
    },
    [hasMore, isLoading, onLoadMore],
  );

  // ── render ────────────────────────────────────────────────────────────────
  return (
    <div
      ref={parentRef}
      className={className}
      style={{ overflowY: "auto", ...style }}
    >
      <div
        style={{
          height: virtualizer.getTotalSize(),
          width: "100%",
          position: "relative",
        }}
      >
        {virtualItems.map((virtualItem) => {
          const isSentinel = virtualItem.index >= items.length;

          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              {isSentinel ? (
                <div
                  ref={sentinelRef}
                  className="py-8 w-full flex justify-center"
                >
                  {isLoading &&
                    (loader ?? (
                      <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    ))}
                </div>
              ) : (
                renderItem(items[virtualItem.index], virtualItem.index)
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
