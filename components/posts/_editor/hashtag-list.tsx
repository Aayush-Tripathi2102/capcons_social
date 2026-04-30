"use client";

import { forwardRef, useCallback, useImperativeHandle, useState } from "react";
import { Hash, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HashtagItem } from "./types";

export interface HashtagListRef {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean;
}

interface HashtagListProps {
  items: HashtagItem[];
  command: (item: HashtagItem) => void;
}

function formatCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export const HashtagList = forwardRef<HashtagListRef, HashtagListProps>(
  ({ items, command }, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const selectItem = useCallback(
      (index: number) => {
        const item = items[index];
        if (item) command({ ...item, id: item.tags, label: item.tags });
      },
      [command, items],
    );

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }: { event: KeyboardEvent }) => {
        if (event.key === "ArrowUp") {
          setSelectedIndex((i) => (i + items.length - 1) % items.length);
          return true;
        }
        if (event.key === "ArrowDown") {
          setSelectedIndex((i) => (i + 1) % items.length);
          return true;
        }
        if (event.key === "Enter") {
          selectItem(selectedIndex);
          return true;
        }
        return false;
      },
    }));

    if (items.length === 0) {
      return (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl p-3">
          <p className="text-xs text-zinc-400 text-center">No trending tags</p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl overflow-hidden py-1 min-w-40">
        {items.map((item, index) => (
          <button
            key={item.tags}
            onClick={() => selectItem(index)}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2 text-left transition-colors",
              index === selectedIndex
                ? "bg-primary/10 dark:bg-primary/40"
                : "hover:bg-zinc-50 dark:hover:bg-zinc-900",
            )}
          >
            <div className="size-7 rounded-full bg-primary/10 dark:bg-primary/60 flex items-center justify-center shrink-0">
              <Hash className="size-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                #{item.tags}
              </p>
              {item.total !== undefined && (
                <div className="flex items-center gap-1">
                  <TrendingUp className="size-2.5 text-zinc-400" />
                  <p className="text-xs text-zinc-400">
                    {formatCount(item.total)} posts
                  </p>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    );
  },
);

HashtagList.displayName = "HashtagList";
