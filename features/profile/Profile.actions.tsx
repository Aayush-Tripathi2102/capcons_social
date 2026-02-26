"use client";

import { MoreHorizontal, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  MenuTrigger,
  MenuPopup,
  MenuItem,
  MenuSeparator,
} from "@/components/ui/menu";
import { Tooltip, TooltipTrigger, TooltipPopup } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { useProfileStore } from "@/stores/profile.store";
import { useFollowMutation } from "@/hooks/useProfileMutations";

export function ProfileActions() {
  const { user } = useProfileContext();
  const openEdit = useProfileStore((s) => s.openEditModal);
  const { mutate, isPending } = useFollowMutation(user?.username ?? "");

  if (!user) return null;

  if (user.isOwner) {
    return (
      <Button
        variant="outline"
        onClick={openEdit}
        className="rounded-full font-bold text-[0.9375rem] h-[2.375rem] px-[1rem] border-border"
      >
        Edit profile
      </Button>
    );
  }

  if (user.isBlockedByViewer) {
    return (
      <Button
        variant="destructive"
        className="rounded-full h-[2.375rem] px-[1rem] font-bold"
      >
        Blocked
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-[0.5rem]">
      {/* More options menu */}
      <Menu>
        <MenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="More options"
              className="rounded-full w-[2.375rem] h-[2.375rem] border-border"
            />
          }
        >
          <MoreHorizontal className="w-[1.25rem] h-[1.25rem]" />
        </MenuTrigger>
        <MenuPopup className="w-[12.5rem]">
          <MenuItem>Add/remove from Lists</MenuItem>
          <MenuItem>View Moments</MenuItem>
          <MenuSeparator />
          <MenuItem className="text-danger">Block @{user.username}</MenuItem>
          <MenuItem className="text-danger">Report @{user.username}</MenuItem>
        </MenuPopup>
      </Menu>

      {/* Message button (only when following) */}
      {user.isFollowedByViewer && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="Message"
                className="rounded-full w-[2.375rem] h-[2.375rem] border-border"
              />
            }
          >
            <Mail className="w-[1.25rem] h-[1.25rem]" />
          </TooltipTrigger>
          <TooltipPopup>Message</TooltipPopup>
        </Tooltip>
      )}

      {/* Follow / Unfollow button */}
      <Button
        onClick={() =>
          mutate({ userId: user.id, isFollowing: user.isFollowedByViewer })
        }
        disabled={isPending}
        aria-pressed={user.isFollowedByViewer}
        variant={user.isFollowedByViewer ? "outline" : "default"}
        className={cn(
          "rounded-full font-bold text-[0.9375rem] h-[2.375rem] px-[1rem] group transition-all",
          !user.isFollowedByViewer &&
            "bg-brand hover:bg-brand-hover text-white border-0",
          user.isFollowedByViewer && [
            "border-border min-w-[6.5rem]",
            "hover:border-danger hover:text-danger hover:bg-danger/10",
          ],
        )}
      >
        <span className={cn(user.isFollowedByViewer && "group-hover:hidden")}>
          {user.isFollowedByViewer ? "Following" : "Follow"}
        </span>
        {user.isFollowedByViewer && (
          <span className="hidden group-hover:inline">Unfollow</span>
        )}
      </Button>
    </div>
  );
}
