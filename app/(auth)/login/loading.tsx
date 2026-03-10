"use client";

import { Skeleton } from "@/components/ui/skeleton";

export default function LoginFormSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex justify-center">
        <Skeleton className="h-8 w-32" />
      </div>

      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="flex flex-col gap-3 w-full">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>

        <div className="flex flex-col gap-2">
          <Skeleton className="h-11 w-full rounded-lg" />
        </div>
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>

      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-52" />
      </div>
    </div>
  );
}
