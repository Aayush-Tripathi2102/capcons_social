import { Skeleton } from "@/components/ui/skeleton";

export default function EditorLoader() {
  return (
    <div className="border-t border-border bg-card w-full">
      {/* Top bar: avatar + formatting toolbar */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
        {/* Avatar + name + handle */}
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-20 rounded-full" />
            <Skeleton className="h-2.5 w-14 rounded-full" />
          </div>
        </div>

        {/* Formatting toolbar buttons */}
        <div className="flex items-center gap-1 px-3 py-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="size-7 rounded-lg" />
          ))}
          <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800 mx-1" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i + 4} className="size-7 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Editor area */}
      <div className="px-4 py-3 space-y-2">
        <Skeleton className="h-3.5 w-3/4 rounded-full" />
        <Skeleton className="h-3.5 w-1/2 rounded-full" />
      </div>

      {/* Bottom bar: media icons + submit button */}
      <div className="flex items-center justify-between px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
        {/* Media/emoji/poll icons */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="size-8 rounded-lg" />
          ))}
          <div className="w-px h-5 bg-zinc-200 dark:bg-zinc-800 mx-1" />
          <Skeleton className="size-8 rounded-lg" />
        </div>

        {/* Submit button */}
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
    </div>
  );
}
