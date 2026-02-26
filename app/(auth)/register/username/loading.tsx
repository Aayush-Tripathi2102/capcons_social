import { Skeleton } from "@/components/ui/skeleton";

export default function WhatShouldWeCallYouPageSkeleton() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <section className="flex w-full max-w-md flex-col items-center gap-8 py-16">
        <div className="flex flex-col items-center gap-2 text-center">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-4 w-64" />
        </div>

        <Skeleton className="size-20 rounded-full ring-4 ring-muted sm:size-24" />

        <div className="flex w-full flex-col items-center gap-4">
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      </section>
    </main>
  );
}
