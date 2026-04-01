import { Skeleton } from '@/components/ui/skeleton';
import React from 'react'

export function SidebarChecklistSkeleton() {
  return (
    <div className="rounded-2xl border border-zinc-300 p-4 dark:border-border">
      <Skeleton className="aspect-[1.5/1] w-full rounded-xl" />
      <div className="mt-4 flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-8" />
      </div>
      <Skeleton className="mt-3 h-1 w-full rounded-full" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-2 rounded-[0.625rem] px-2.5 py-2"
          >
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-3 flex-1 rounded-full" />
            <Skeleton className="h-3 w-3 rounded-full" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-4 h-10 w-full rounded-[0.625rem]" />
    </div>
  );
}