"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";
import {
  getAutoPlayCenterZoneHeight,
  setAutoPlayCenterZoneHeightOverride,
} from "@/components/media/utils/getAutoPlayCenterZone";

type InfiniteScrollItemKey = string | number | bigint;

const DefaultLoader = () => (
  <div className="flex justify-center py-4">
    <div className="h-6 w-6 animate-spin rounded-full border-b-2 border-primary"></div>
  </div>
);

const DefaultEndMessage = () => (
  <div className="py-4 text-center text-muted-foreground">
    <p>No more items to load</p>
  </div>
);

const DefaultNoItemsFound = () => (
  <div className="py-2 text-center text-muted-foreground">
    <p>No items found</p>
  </div>
);

function InfiniteScrollRow<T>({
  item,
  index,
  renderItem,
  itemClassName,
}: {
  item: T;
  index: number;
  renderItem: (item: T, index?: number) => React.ReactNode;
  itemClassName?: string;
}) {
  return <div className={cn(itemClassName)}>{renderItem(item, index)}</div>;
}

interface InfiniteScrollProps<T> {
  items: T[];
  hasNextPage: boolean;
  isLoading: boolean;
  onLoadMore: () => void | Promise<void>;
  autoPlayCenterZoneHeight?: number;
  debug?: boolean;
  threshold?: number;
  loader?: React.ComponentType;
  endMessage?: React.ReactNode;
  errorMessage?: React.ReactNode;
  noItemsFound?: React.ReactNode;
  renderItem: (item: T, index?: number) => React.ReactNode;
  className?: string;
  itemClassName?: string;
  reverse?: boolean;
  initialLoad?: boolean;
  scrollableTarget?: string;
  virtualized?: boolean;
  useWindowScroll?: boolean;
  getItemKey?: (item: T, index: number) => InfiniteScrollItemKey;
  estimateSize?: (index: number) => number;
  height?: number;
  overscan?: number;
  gap?: number;
  maxRenderedItems?: number;
}

export function InfiniteScroll<T>({
  items,
  hasNextPage,
  isLoading,
  onLoadMore,
  autoPlayCenterZoneHeight,
  debug = false,
  threshold = 100,
  loader: Loader = DefaultLoader,
  endMessage = <DefaultEndMessage />,
  errorMessage,
  noItemsFound = <DefaultNoItemsFound />,
  renderItem,
  className,
  itemClassName,
  reverse = false,
  initialLoad = false,
  scrollableTarget,
  virtualized = true,
  useWindowScroll = true,
  getItemKey,
  estimateSize = () => 50,
  height,
  overscan = 5,
  gap = 16,
  maxRenderedItems,
}: InfiniteScrollProps<T>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  const hasNextPageRef = useRef(hasNextPage);
  const isLoadingRef = useRef(isLoading);
  const loadMorePendingRef = useRef(false);
  const fallbackFrameRef = useRef<number | null>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  const [fallbackWindowState, setFallbackWindowState] = useState({
    scrollOffset: 0,
    viewportSize: 0,
  });
  const [debugZoneFrame, setDebugZoneFrame] = useState({
    left: 0,
    width: 0,
  });
  const [debugZoneHeight, setDebugZoneHeight] = useState(() =>
    getAutoPlayCenterZoneHeight(
      typeof window === "undefined" ? 1024 : window.innerWidth,
    ),
  );

  const orderedItems = useMemo(
    () => (reverse ? [...items].reverse() : items),
    [items, reverse],
  );

  const shouldUseWindowScroll = virtualized && useWindowScroll && !height;
  const allRows = virtualized
    ? orderedItems.length + (hasNextPage ? 1 : 0)
    : orderedItems.length;

  useEffect(() => {
    onLoadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    hasNextPageRef.current = hasNextPage;
  }, [hasNextPage]);

  useEffect(() => {
    isLoadingRef.current = isLoading;
    if (!isLoading) {
      loadMorePendingRef.current = false;
    }
  }, [isLoading]);

  const triggerLoadMore = useCallback(async () => {
    if (
      loadMorePendingRef.current ||
      !hasNextPageRef.current ||
      isLoadingRef.current
    ) {
      return;
    }

    loadMorePendingRef.current = true;

    try {
      await Promise.resolve(onLoadMoreRef.current());
    } catch {
      loadMorePendingRef.current = false;
    } finally {
      if (!isLoadingRef.current) {
        loadMorePendingRef.current = false;
      }
    }
  }, []);

  const resolveItemKey = useCallback(
    (item: T, index: number) => getItemKey?.(item, index) ?? index,
    [getItemKey],
  );

  useEffect(() => {
    if (!initialLoad || orderedItems.length > 0 || !hasNextPage || isLoading) {
      return;
    }

    void triggerLoadMore();
  }, [
    hasNextPage,
    initialLoad,
    isLoading,
    orderedItems.length,
    triggerLoadMore,
  ]);

  useEffect(() => {
    setAutoPlayCenterZoneHeightOverride(autoPlayCenterZoneHeight);

    return () => {
      setAutoPlayCenterZoneHeightOverride(undefined);
    };
  }, [autoPlayCenterZoneHeight]);

  useEffect(() => {
    if (!debug) {
      return;
    }

    const updateDebugZoneHeight = () => {
      setDebugZoneHeight((current) => {
        const nextHeight = getAutoPlayCenterZoneHeight(window.innerWidth);
        return current === nextHeight ? current : nextHeight;
      });
    };

    updateDebugZoneHeight();
    window.addEventListener("resize", updateDebugZoneHeight);

    return () => {
      window.removeEventListener("resize", updateDebugZoneHeight);
    };
  }, [autoPlayCenterZoneHeight, debug]);

  const updateDebugZoneFrame = useCallback(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const { left, width } = element.getBoundingClientRect();

    setDebugZoneFrame((current) =>
      current.left === left && current.width === width
        ? current
        : { left, width },
    );
  }, []);

  useEffect(() => {
    if (!debug) {
      return;
    }

    updateDebugZoneFrame();
    window.addEventListener("resize", updateDebugZoneFrame);

    if (typeof ResizeObserver === "undefined") {
      return () => {
        window.removeEventListener("resize", updateDebugZoneFrame);
      };
    }

    const observer = new ResizeObserver(() => {
      updateDebugZoneFrame();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    observer.observe(document.body);
    observer.observe(document.documentElement);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateDebugZoneFrame);
    };
  }, [debug, updateDebugZoneFrame]);

  const updateScrollMargin = useCallback(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const nextScrollMargin =
      element.getBoundingClientRect().top + window.scrollY;

    setScrollMargin((current) =>
      current === nextScrollMargin ? current : nextScrollMargin,
    );
  }, []);

  useEffect(() => {
    if (!shouldUseWindowScroll) {
      return;
    }

    updateScrollMargin();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateScrollMargin);

      return () => {
        window.removeEventListener("resize", updateScrollMargin);
      };
    }

    const observer = new ResizeObserver(() => {
      updateScrollMargin();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    observer.observe(document.body);
    window.addEventListener("resize", updateScrollMargin);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollMargin);
    };
  }, [orderedItems.length, shouldUseWindowScroll, updateScrollMargin]);

  const sharedVirtualizerOptions = {
    count: allRows,
    estimateSize,
    overscan,
    gap,
    enabled: virtualized,
    getItemKey: (index: number) =>
      index >= orderedItems.length
        ? `loader-${orderedItems.length}`
        : resolveItemKey(orderedItems[index], index),
    measureElement: (el: Element | null) =>
      (el as HTMLElement | null)?.getBoundingClientRect().height ??
      estimateSize(0),
  };

  const windowVirtualizer = useWindowVirtualizer({
    ...sharedVirtualizerOptions,
    enabled: shouldUseWindowScroll,
    scrollMargin,
  });

  const elementVirtualizer = useVirtualizer({
    ...sharedVirtualizerOptions,
    enabled: virtualized && !shouldUseWindowScroll,
    getScrollElement: () => containerRef.current,
  });

  const virtualizer =
    virtualized && shouldUseWindowScroll
      ? windowVirtualizer
      : elementVirtualizer;
  const virtualItems = useMemo(
    () => (virtualized ? virtualizer.getVirtualItems() : []),
    [virtualized, virtualizer],
  );

  useEffect(() => {
    if (!virtualized || virtualItems.length === 0) {
      return;
    }

    const lastItem = virtualItems[virtualItems.length - 1];

    if (!lastItem || lastItem.index < orderedItems.length - 1) {
      return;
    }

    void triggerLoadMore();
  }, [orderedItems.length, triggerLoadMore, virtualItems, virtualized]);

  useEffect(() => {
    if (virtualized) {
      return;
    }

    const loadingNode = loadingRef.current;

    if (!loadingNode) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void triggerLoadMore();
        }
      },
      {
        root: scrollableTarget
          ? document.getElementById(scrollableTarget)
          : null,
        rootMargin: `${threshold}px`,
        threshold: 0,
      },
    );

    observer.observe(loadingNode);

    return () => {
      observer.disconnect();
    };
  }, [scrollableTarget, threshold, triggerLoadMore, virtualized]);

  const shouldCapFallbackItems =
    !virtualized &&
    !!maxRenderedItems &&
    maxRenderedItems > 0 &&
    !reverse &&
    orderedItems.length > maxRenderedItems;

  const updateFallbackWindow = useCallback(() => {
    if (!shouldCapFallbackItems) {
      return;
    }

    const container = containerRef.current;

    if (!container) {
      return;
    }

    let nextScrollOffset = 0;
    let nextViewportSize = 0;

    if (height) {
      nextScrollOffset = container.scrollTop;
      nextViewportSize = container.clientHeight || height;
    } else if (scrollableTarget) {
      const target = document.getElementById(scrollableTarget);

      if (!target) {
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();

      nextScrollOffset = Math.max(
        0,
        target.scrollTop + targetRect.top - containerRect.top,
      );
      nextViewportSize = target.clientHeight;
    } else {
      const containerRect = container.getBoundingClientRect();

      nextScrollOffset = Math.max(0, -containerRect.top);
      nextViewportSize = window.innerHeight;
    }

    setFallbackWindowState((current) =>
      current.scrollOffset === nextScrollOffset &&
      current.viewportSize === nextViewportSize
        ? current
        : {
            scrollOffset: nextScrollOffset,
            viewportSize: nextViewportSize,
          },
    );
  }, [height, scrollableTarget, shouldCapFallbackItems]);

  useEffect(() => {
    if (!shouldCapFallbackItems) {
      setFallbackWindowState((current) =>
        current.scrollOffset === 0 && current.viewportSize === 0
          ? current
          : { scrollOffset: 0, viewportSize: 0 },
      );
      return;
    }

    const scheduleUpdate = () => {
      if (fallbackFrameRef.current !== null) {
        return;
      }

      fallbackFrameRef.current = window.requestAnimationFrame(() => {
        fallbackFrameRef.current = null;
        updateFallbackWindow();
      });
    };

    updateFallbackWindow();

    if (height) {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      container.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", scheduleUpdate);

      return () => {
        container.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);

        if (fallbackFrameRef.current !== null) {
          window.cancelAnimationFrame(fallbackFrameRef.current);
          fallbackFrameRef.current = null;
        }
      };
    }

    if (scrollableTarget) {
      const target = document.getElementById(scrollableTarget);

      if (!target) {
        return;
      }

      target.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("resize", scheduleUpdate);

      return () => {
        target.removeEventListener("scroll", scheduleUpdate);
        window.removeEventListener("resize", scheduleUpdate);

        if (fallbackFrameRef.current !== null) {
          window.cancelAnimationFrame(fallbackFrameRef.current);
          fallbackFrameRef.current = null;
        }
      };
    }

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);

      if (fallbackFrameRef.current !== null) {
        window.cancelAnimationFrame(fallbackFrameRef.current);
        fallbackFrameRef.current = null;
      }
    };
  }, [
    height,
    orderedItems.length,
    scrollableTarget,
    shouldCapFallbackItems,
    updateFallbackWindow,
  ]);

  const cappedFallbackState = useMemo(() => {
    if (
      virtualized ||
      !maxRenderedItems ||
      maxRenderedItems <= 0 ||
      reverse ||
      orderedItems.length <= maxRenderedItems
    ) {
      return {
        startIndex: 0,
        topSpacerHeight: 0,
        bottomSpacerHeight: 0,
        visibleItems: orderedItems,
      };
    }

    const estimatedRowSize = Math.max(1, estimateSize(0) + gap);
    const viewportRows = Math.max(
      1,
      Math.ceil(
        (fallbackWindowState.viewportSize || estimatedRowSize) / estimatedRowSize,
      ),
    );
    const visibleCount = Math.min(
      orderedItems.length,
      Math.max(maxRenderedItems, viewportRows + overscan * 2),
    );
    const centeredBuffer = Math.max(
      overscan,
      Math.floor((visibleCount - viewportRows) / 2),
    );
    const approximateStartIndex = Math.max(
      0,
      Math.floor(fallbackWindowState.scrollOffset / estimatedRowSize) -
        centeredBuffer,
    );
    const startIndex = Math.min(
      approximateStartIndex,
      Math.max(0, orderedItems.length - visibleCount),
    );
    const endIndex = Math.min(orderedItems.length, startIndex + visibleCount);
    let topSpacerHeight = 0;
    let bottomSpacerHeight = 0;

    for (let index = 0; index < startIndex; index += 1) {
      topSpacerHeight += estimateSize(index) + gap;
    }

    for (let index = endIndex; index < orderedItems.length; index += 1) {
      bottomSpacerHeight += estimateSize(index) + gap;
    }

    return {
      startIndex,
      topSpacerHeight,
      bottomSpacerHeight,
      visibleItems: orderedItems.slice(startIndex, endIndex),
    };
  }, [
    estimateSize,
    fallbackWindowState.scrollOffset,
    fallbackWindowState.viewportSize,
    gap,
    maxRenderedItems,
    orderedItems,
    overscan,
    reverse,
    virtualized,
  ]);

  const renderLoaderRow = () => {
    if (!hasNextPage) {
      return null;
    }

    return isLoading ? <Loader /> : null;
  };

  const debugZone =
    debug &&
    typeof document !== "undefined" &&
    debugZoneFrame.width > 0
      ? createPortal(
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-40 overflow-visible"
            style={{
              top: "50vh",
              left: debugZoneFrame.left,
              width: debugZoneFrame.width,
              transform: "translateY(-50%)",
            }}
          >
            <div
              className="w-full rounded-2xl border border-red-500/50 bg-red-500/12"
              style={{ height: debugZoneHeight }}
            />
          </div>,
          document.body,
        )
      : null;

  if (virtualized) {
    return (
      <div
        ref={containerRef}
        className={cn(
          shouldUseWindowScroll ? "relative w-full" : "relative overflow-auto",
          className,
        )}
        style={shouldUseWindowScroll ? undefined : { height }}
        role="feed"
        aria-busy={isLoading}
        aria-label="Scrollable content list"
      >
        {debugZone}

        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualItems.map((virtualItem) => {
            const isLoaderRow = virtualItem.index >= orderedItems.length;
            const item = orderedItems[virtualItem.index];
            const offset = shouldUseWindowScroll
              ? virtualItem.start - scrollMargin
              : virtualItem.start;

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
                  transform: `translateY(${offset}px)`,
                }}
              >
                {isLoaderRow ? (
                  renderLoaderRow()
                ) : (
                  <InfiniteScrollRow
                    item={item}
                    index={virtualItem.index}
                    renderItem={renderItem}
                    itemClassName={itemClassName}
                  />
                )}
              </div>
            );
          })}
        </div>

        {errorMessage && (
          <div className="py-4 text-center text-destructive">
            {errorMessage}
          </div>
        )}

        {!hasNextPage && !isLoading && orderedItems.length > 0 && endMessage}
        {!hasNextPage &&
          !isLoading &&
          orderedItems.length === 0 &&
          noItemsFound}
      </div>
    );
  }

  const renderedItems = cappedFallbackState.visibleItems.map(
    (item, visibleIndex) => {
      const index = cappedFallbackState.startIndex + visibleIndex;

      return (
        <InfiniteScrollRow
          key={resolveItemKey(item, index)}
          item={item}
          index={index}
          renderItem={renderItem}
          itemClassName={itemClassName}
        />
      );
    },
  );

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      role="feed"
      aria-busy={isLoading}
      aria-label="Scrollable content list"
    >
      {debugZone}

      <div
        className="space-y-4"
        style={
          reverse
            ? { display: "flex", flexDirection: "column-reverse" }
            : undefined
        }
      >
        {cappedFallbackState.topSpacerHeight > 0 && (
          <div
            aria-hidden="true"
            style={{ height: cappedFallbackState.topSpacerHeight }}
          />
        )}

        {renderedItems}

        {cappedFallbackState.bottomSpacerHeight > 0 && (
          <div
            aria-hidden="true"
            style={{ height: cappedFallbackState.bottomSpacerHeight }}
          />
        )}

        <div ref={loadingRef} className="h-1" />

        {isLoading && <Loader />}

        {errorMessage && (
          <div className="py-4 text-center text-destructive">{errorMessage}</div>
        )}

        {!hasNextPage && !isLoading && orderedItems.length > 0 && endMessage}
        {!hasNextPage &&
          !isLoading &&
          orderedItems.length === 0 &&
          noItemsFound}
      </div>
    </div>
  );
}

export type { InfiniteScrollProps };
