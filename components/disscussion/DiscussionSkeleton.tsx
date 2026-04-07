"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function DiscussionSkeletonItem({ nested = false }: { nested?: boolean }) {
  return (
    <div className={cn("flex gap-3", nested && "pl-8")}>
      <Skeleton className="mt-1 size-8 rounded-full" />

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-24 rounded-full" />
          <Skeleton className="h-3 w-16 rounded-full" />
        </div>

        <div className="space-y-1.5">
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-3 w-11/12 rounded-full" />
          <Skeleton className="h-3 w-2/3 rounded-full" />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Skeleton className="h-6 w-18 rounded-md" />
          <Skeleton className="h-6 w-18 rounded-md" />
          <Skeleton className="h-6 w-14 rounded-md" />
        </div>
      </div>
    </div>
  );
}

export function DiscussionCommentsSkeleton({
  count = 4,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-5", className)}>
      {Array.from({ length: count }, (_, index) => (
        <DiscussionSkeletonItem key={`discussion-skeleton-${index}`} />
      ))}
    </div>
  );
}

export function DiscussionRepliesSkeleton({
  count = 3,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn("space-y-4 pt-2", className)}>
      {Array.from({ length: count }, (_, index) => (
        <DiscussionSkeletonItem
          key={`discussion-reply-skeleton-${index}`}
          nested
        />
      ))}
    </div>
  );
}
