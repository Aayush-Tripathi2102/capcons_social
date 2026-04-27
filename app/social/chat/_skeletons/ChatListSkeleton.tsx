import { Skeleton } from '@/components/ui/skeleton';
import React from 'react'

export default function ChatListSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2">
      <div className="relative h-fit w-fit shrink-0">
        <Skeleton className="size-11 rounded-full bg-muted" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-col min-w-0 items-start gap-1.5 leading-none">
          <Skeleton className="w-24 h-3.5 rounded" />
          <Skeleton className="w-12 h-2.5 rounded" />
        </div>
        <Skeleton className="mt-2 w-3/4 h-3 rounded" />
      </div>
    </div>
  );
}
