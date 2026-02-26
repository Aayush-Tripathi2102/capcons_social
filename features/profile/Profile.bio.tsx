"use client";

import { useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { useIsBioExpanded, useProfileStore } from "@/stores/profile.store";

export function ProfileBio() {
  const { user } = useProfileContext();
  const isBioExpanded = useIsBioExpanded();
  const toggleBio = useProfileStore((s) => s.toggleBio);

  // Derived computation for bio links - zero useEffect
  const parsedBio = useMemo(
    () => (user?.bio ? parseBioLinks(user.bio) : null),
    [user?.bio],
  );

  const needsTruncation = (user?.bio?.length ?? 0) > 160;

  if (!parsedBio) return null;

  return (
    <div className="mt-[0.75rem]">
      <p
        className={cn(
          "text-[0.9375rem] leading-[1.25rem] text-text-primary",
          !isBioExpanded && needsTruncation && "line-clamp-3",
        )}
      >
        {parsedBio}
      </p>
      {needsTruncation && (
        <button
          onClick={toggleBio}
          className="text-brand text-[0.9375rem] hover:underline mt-[0.25rem]"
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
