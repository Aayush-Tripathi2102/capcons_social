"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";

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
  threshold?: number;
  loader?: React.ComponentType;
  endMessage?: React.ReactNode;
  errorMessage?: React.ReactNode;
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
  threshold = 100,
  loader: Loader = DefaultLoader,
  endMessage = <DefaultEndMessage />,
  errorMessage,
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
  const [scrollMargin, setScrollMargin] = useState(0);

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

  const maxIndexRef = useRef(0);

  const rangeExtractor = useCallback(
    (range: { startIndex: number; endIndex: number }) => {
      maxIndexRef.current = Math.max(maxIndexRef.current, range.endIndex);
      
      const result = [];
      for (let i = 0; i <= maxIndexRef.current; i++) {
        result.push(i);
      }
      return result;
    },
    []
  );

  const sharedVirtualizerOptions = {
    count: allRows,
    estimateSize,
    overscan,
    gap,
    enabled: virtualized,
    rangeExtractor,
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

  const noItemsFound = (
    <div className="py-8 text-center text-muted-foreground">
      <p>No items found</p>
    </div>
  );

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
        visibleItems: orderedItems,
      };
    }

    const startIndex = orderedItems.length - maxRenderedItems;
    let topSpacerHeight = 0;

    for (let index = 0; index < startIndex; index += 1) {
      topSpacerHeight += estimateSize(index) + gap;
    }

    return {
      startIndex,
      topSpacerHeight,
      visibleItems: orderedItems.slice(startIndex),
    };
  }, [estimateSize, gap, maxRenderedItems, orderedItems, reverse, virtualized]);

  const renderLoaderRow = () => {
    if (!hasNextPage) {
      return null;
    }

    return isLoading ? <Loader /> : null;
  };

  if (virtualized) {
    return (
      <div
        ref={containerRef}
        className={cn(
          shouldUseWindowScroll ? "relative w-full" : "overflow-auto",
          className,
        )}
        style={shouldUseWindowScroll ? undefined : { height }}
        role="feed"
        aria-busy={isLoading}
        aria-label="Scrollable content list"
      >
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
      className={cn("space-y-4", className)}
      style={
        reverse
          ? { display: "flex", flexDirection: "column-reverse" }
          : undefined
      }
      role="feed"
      aria-busy={isLoading}
      aria-label="Scrollable content list"
    >
      {cappedFallbackState.topSpacerHeight > 0 && (
        <div
          aria-hidden="true"
          style={{ height: cappedFallbackState.topSpacerHeight }}
        />
      )}

      {renderedItems}

      <div ref={loadingRef} className="h-1" />

      {isLoading && <Loader />}

      {errorMessage && (
        <div className="py-4 text-center text-destructive">{errorMessage}</div>
      )}

      {!hasNextPage && !isLoading && orderedItems.length > 0 && endMessage}
      {!hasNextPage && !isLoading && orderedItems.length === 0 && noItemsFound}
    </div>
  );
}

export type { InfiniteScrollProps };
