import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

export function ReferCardLoader() {
  return (
    <Card className="p-4!">
      <Card className="overflow-hidden! border-none! shadow-none! before:shadow-none!">
        <div className="bg-primary/5 dark:bg-muted flex aspect-video flex-col justify-end p-4 pb-6 relative">
          <Skeleton className="absolute top-4 left-4 h-10 w-32 px-4! py-3!" />
          <div className="space-y-2 text-left">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
          {/* Gift box placeholder */}
          <Skeleton className="absolute -bottom-15 -right-12 size-42 rounded-full opacity-20" />
        </div>
      </Card>

      <CardContent className="p-0! mt-2!">
        <div className="space-y-4 mt-4 text-left">
          <Skeleton className="h-4 w-28" />
          
          <div className="space-y-3">
            {/* Steps */}
            <div className="flex gap-2 items-center">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-3 w-40" />
            </div>
            <div className="flex gap-2 items-center">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-3 w-56" />
            </div>
            <div className="flex gap-2 items-center">
              <Skeleton className="size-4 rounded-full" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>

          <div className="mt-4 space-y-2 pt-2">
            <Skeleton className="h-3 w-24" />
            <div className="flex gap-2">
              <Skeleton className="h-10 flex-1 rounded-md" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}