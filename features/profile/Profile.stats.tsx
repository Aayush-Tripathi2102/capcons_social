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
  const { user: userData } = useProfileContext();
  const user = userData?.data;
  if (!user) return null;

  const stats = [
    {
      count: user?.post_count ?? 0,
      label: "Posts",
      href: `/profile/${user?.userslug}/posts`,
    },
    {
      count: user?.friend_count ?? 0,
      label: "Friends",
      href: `/profile/${user?.userslug}/friends`,
    },
    {
      count: user?.invitation_count ?? 0,
      label: "Followers",
      href: `/profile/${user?.userslug}/followers`,
    },
  ] as const;

  return (
    <div className="flex gap-5 mt-3">
      {stats.map(({ count, label, href }) => (
        <PreviewCard key={label}>
          <PreviewCardTrigger
            render={<Link href={href} />}
            className="flex gap-1 hover:underline decoration-text-primary group h-auto p-0"
          >
            <span className="text-[0.9375rem] font-bold text-text-primary">
              {formatNumber(count)}
            </span>
            <span className="text-[0.9375rem] text-text-secondary">
              {label}
            </span>
          </PreviewCardTrigger>
          <PreviewCardPopup className="w-75 p-4">
            <div className="text-sm">
              Preview of {label.toLowerCase()} for @{user?.userslug}
            </div>
          </PreviewCardPopup>
        </PreviewCard>
      ))}
    </div>
  );
}
