"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { useIsBioExpanded, useProfileStore } from "@/stores/profile.store";

export function ProfileBio() {
  const { data: userData } = useProfileContext();
  const user = userData;
  const isBioExpanded = useIsBioExpanded();
  const toggleBio = useProfileStore((s) => s.toggleBio);

  // Derived computation for bio links — React Compiler auto-memoizes this
  const parsedBio = user?.description ? parseBioLinks(user.description) : null;
  const parsedTagLine = user?.tagline ? parseBioLinks(user.tagline) : null;

  const needsTruncation = (user?.description?.length ?? 0) > 160;

  if (!parsedBio) return null;

  return (
    <div className="mt-3 space-y-2">
      {parsedTagLine && (
        <p
          className={cn(
            "text-[0.9375rem] leading-5 text-text-primary",
          )}
        >
          {parsedTagLine}
        </p>
      )}
      <p
        className={cn(
          "text-[0.9375rem] leading-5 text-text-primary",
          !isBioExpanded && needsTruncation && "line-clamp-3",
        )}
      >
        {parsedBio}
      </p>
      {needsTruncation && (
        <button
          onClick={toggleBio}
          className="text-brand text-[0.9375rem] hover:underline mt-1"
        >
          {isBioExpanded ? "Show less" : "Show more"}
        </button>
      )}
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
