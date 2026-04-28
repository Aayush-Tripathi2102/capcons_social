"use client";

import Link from "next/link";
import {
  PreviewCard,
  PreviewCardTrigger,
  PreviewCardPopup,
} from "@/components/ui/preview-card";
import { useProfileContext } from "./Profile.context";
import { formatNumber } from "@/lib/utils/format";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfileStats() {
  const { data: userData, isLoading, type } = useProfileContext();
  const user = userData;
  console.log(userData)
  if (isLoading) {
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

  if (!user) return null;

  const stats = [
    {
      count: user?.total_post ?? 0,
      label: "Posts",
      href: `/social/profile/${user?.slug}`,
    },
    {
      count: type === "circle" ? user?.members_count ?? 0 : user?.friend_count ?? 0,
      label: type === "circle" ? "Members" : "Friends",
      href: `/social/profile/${user?.slug}/${type === "circle" ? "members" : "friends"}`,
    },
    {
      count: user?.follower_count ?? 0,
      label: "Followers",
      href: `/social/profile/${user?.slug}/followers`,
    },
  ] as const;

  return (
    <div className="flex gap-5 mt-3">
      {stats.map(({ count, label, href }) => {
        console.log(count, href, label)
        return (
        <PreviewCard key={label}>
          <PreviewCardTrigger
            render={<Link href={href} />}
            className="flex gap-1 hover:underline decoration-text-primary group h-auto p-0"
          >
            <span className="text-xs sm:text-sm font-medium! text-text-primary">
              {formatNumber(count)}
            </span>
            <span className="text-xs sm:text-sm text-text-secondary">
              {label}
            </span>
          </PreviewCardTrigger>
          <PreviewCardPopup className="px-4 py-2 w-full!">
            <div className="text-xs">
              Preview of {label.toLowerCase()} for @{user?.slug}
            </div>
          </PreviewCardPopup>
        </PreviewCard>
      )})}
    </div>
  );
}
