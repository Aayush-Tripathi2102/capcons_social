import React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

export function TrendingCoursesLoader() {
  return (
    <Card className="border-none! p-0! bg-transparent shadow-none! before:shadow-none! gap-2!">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-32 mb-4" />
        <ArrowRight className="size-4 text-muted-foreground/50" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i} className="p-2! flex-row! items-center gap-3! rounded-xl!">
            <Skeleton className="shrink-0 size-12 rounded-lg" />
            <div className="space-y-1.5 flex-1 py-0.5">
              <Skeleton className="h-3.5 w-[85%]" />
              <div className="space-y-1">
                <Skeleton className="h-2.5 w-full" />
                <Skeleton className="h-2.5 w-[70%]" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </Card>
  );
}
