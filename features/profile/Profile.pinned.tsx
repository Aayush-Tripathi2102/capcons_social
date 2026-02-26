"use client";

import { Pin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useProfileContext } from "./Profile.context";
import { PostCard } from "./PostCard";

export function ProfilePinned() {
  const { user } = useProfileContext();

  if (!user?.pinnedPost) return null;

  return (
    <Card className="rounded-none border-x-0 border-t-0 border-b border-border shadow-none">
      <CardContent className="p-[1rem]">
        <div className="flex items-center gap-[0.375rem] text-[0.8125rem] text-text-secondary mb-[0.5rem]">
          <Pin className="w-[0.875rem] h-[0.875rem]" aria-hidden="true" />
          <span className="font-medium">Pinned post</span>
        </div>
        <PostCard post={user.pinnedPost} />
      </CardContent>
    </Card>
  );
}
