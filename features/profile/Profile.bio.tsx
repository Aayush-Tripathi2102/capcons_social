"use client";

import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { useIsBioExpanded, useProfileStore } from "@/stores/profile.store";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function ProfileBio() {
  const { data: userData, isLoading } = useProfileContext();
  const user = userData;
  const isBioExpanded = useIsBioExpanded();
  const toggleBio = useProfileStore((s) => s.toggleBio);

  // Derived computation for bio links — React Compiler auto-memoizes this
  const parsedBio = user?.description ? parseBioLinks(user.description) : null;
  const parsedTagLine = user?.tagline ? parseBioLinks(user.tagline) : null;

  const needsTruncation = (user?.description?.length ?? 0) > 160;

  if (isLoading) {
    return (
      <div className="mt-3 flex flex-col gap-2">
        <Skeleton className="h-4 w-full rounded-lg" />
        <Skeleton className="h-4 w-[75%] rounded-lg" />
      </div>
    );
  }

  if (!parsedBio) return null;

  return (
    <div className="mt-3 space-y-2">
      {parsedTagLine && (
        <p className={cn("text-xs sm:text-sm leading-5 text-text-primary")}>
          {parsedTagLine}
        </p>
      )}
      <p
        className={cn(
          "text-xs sm:text-sm leading-5 text-text-primary",
          !isBioExpanded && needsTruncation && "line-clamp-3",
        )}
      >
        {parsedBio}{" "}
        {needsTruncation && (
          <button
            onClick={toggleBio}
            className="text-primary text-xs sm:text-sm hover:underline"
          >
            {isBioExpanded ? "Show less" : "Show more"}
          </button>
        )}
      </p>
    </div>
  );
}

// Pure function for bio parsing
function parseBioLinks(bio: string): (string | React.ReactNode)[] {
  const words = bio.split(/(\s+)/);
  return words.map((word, i) => {
    if (word.startsWith("@")) {
      return (
        <Link
          key={i}
          href={`/profile/${word.slice(1)}`}
          className="text-brand hover:underline"
        >
          {word}
        </Link>
      );
    }
    if (word.startsWith("#")) {
      return (
        <Link
          key={i}
          href={`/search?q=${encodeURIComponent(word)}`}
          className="text-brand hover:underline"
        >
          {word}
        </Link>
      );
    }
    return word;
  });
}
