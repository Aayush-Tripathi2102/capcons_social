import { Skeleton } from "@/components/ui/skeleton";

export function ProfileCoverSkeleton() {
  return <Skeleton className="w-full h-37.5 sm:h-50 rounded-none!" />;
}

export function ProfileAvatarSkeleton() {
  return (
    <Skeleton className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-full bg-zinc-100! dark:bg-zinc-800!" />
  );
}

export function ProfileActionsSkeleton() {
  return (
    <div className="flex gap-2 float-right">
      <Skeleton className="w-26 h-3 rounded-full" />
      <Skeleton className="w-26 h-3 rounded-full" />
    </div>
  );
}

export function ProfileIdentitySkeleton() {
  return (
    <div className="flex flex-col gap-2 mt-1 py-1">
      <Skeleton className="h-6 w-[40%] rounded-lg" />
      <Skeleton className="h-4 w-[25%] rounded-lg" />
    </div>
  );
}

export function ProfileBioSkeleton() {
  return (
    <div className="mt-3 flex flex-col gap-2">
      <Skeleton className="h-4 w-full rounded-lg" />
      <Skeleton className="h-4 w-[75%] rounded-lg" />
    </div>
  );
}

export function ProfileStatsSkeleton() {
  return (
    <div className="flex flex-col gap-3 py-3">
      <div className="flex gap-3 mt-1">
        <Skeleton className="h-4 w-40 rounded-lg" />
        <Skeleton className="h-4 w-32 rounded-lg" />
      </div>
      <div className="flex gap-5">
        <Skeleton className="h-4 w-20 rounded-lg" />
        <Skeleton className="h-4 w-20 rounded-lg" />
      </div>
    </div>
  );
}

export function ProfileTabsSkeleton() {
  return (
    <div className="flex gap-4 px-4 py-2 border-b border-border">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-8 w-20 rounded-none" />
      ))}
    </div>
  );
}
