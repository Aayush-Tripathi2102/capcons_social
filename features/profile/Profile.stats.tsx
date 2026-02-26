"use client";

import Link from "next/link";
import {
  PreviewCard,
  PreviewCardTrigger,
  PreviewCardPopup,
} from "@/components/ui/preview-card";
import { useProfileContext } from "./Profile.context";
import { formatNumber } from "@/lib/utils/format";

export function ProfileStats() {
  const { user } = useProfileContext();
  if (!user) return null;

  const stats = [
    {
      count: user.followingCount,
      label: "Following",
      href: `/profile/${user.username}/following`,
    },
    {
      count: user.followersCount,
      label: "Followers",
      href: `/profile/${user.username}/followers`,
    },
  ] as const;

  return (
    <div className="flex gap-[1.25rem] mt-[0.75rem]">
      {stats.map(({ count, label, href }) => (
        <PreviewCard key={label}>
          <PreviewCardTrigger
            render={<Link href={href} />}
            className="flex gap-[0.25rem] hover:underline decoration-text-primary group h-auto p-0"
          >
            <span className="text-[0.9375rem] font-bold text-text-primary">
              {formatNumber(count)}
            </span>
            <span className="text-[0.9375rem] text-text-secondary">
              {label}
            </span>
          </PreviewCardTrigger>
          <PreviewCardPopup className="w-[18.75rem] p-[1rem]">
            <div className="text-sm">
              Preview of {label.toLowerCase()} for @{user.username}
            </div>
          </PreviewCardPopup>
        </PreviewCard>
      ))}
    </div>
  );
}
