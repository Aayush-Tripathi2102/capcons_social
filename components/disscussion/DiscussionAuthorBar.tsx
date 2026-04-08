import { cn } from "@/lib/utils";
import { Shield, Crown, Pin } from "lucide-react";
import React from "react";
import { useDiscussion } from "./discussion-context";
import { Comment } from "./types";
import { Button } from "../ui/button";
import { UserCard } from "../feed/components/UserCard";
import Link from "next/link";

export function DiscussionAuthorBar({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { callbacks, features } = useDiscussion();
  const { author } = comment;

  const profileLink = `/social/profile/${author.slug}`;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5",
        className,
      )}
    >
      <div>
        <div className="flex items-center gap-2">
          <UserCard slug={author.slug} authorType="user">
            <Link href={profileLink}>
              <Button
                variant={"link"}
                className={cn(
                  "inline-block overflow-visible! max-w-[160px] h-auto! truncate mx-0 p-0 text-sm font-semibold leading-none hover:underline",
                  author.isMod && "text-green-600 dark:text-green-400",
                  author.isOP &&
                    !author.isMod &&
                    "text-blue-600 dark:text-blue-400",
                  !author.isMod && !author.isOP && "text-foreground",
                )}
                onClick={() => callbacks.onProfileClick?.(author.id, author)}
              >
                {author.name}
              </Button>
            </Link>
          </UserCard>

          {features.showTimestamp && (
            <span className="select-none text-[11px] leading-none text-muted-foreground">
              &bull; {" "}
              {features.dateFormat(comment.createdAt)}
              {comment.isEdited && (
                <span className="ml-1 italic opacity-70">(edited)</span>
              )}
            </span>
          )}
        </div>

        <div className="text-sm text-muted-foreground">@{author?.slug}</div>
      </div>

      {author.isOP && (
        <span className="rounded bg-blue-100 px-1 py-0.5 text-[10px] font-bold leading-none text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          OP
        </span>
      )}

      {author.isMod && (
        <span className="inline-flex items-center gap-0.5 rounded bg-green-100 px-1 py-0.5 text-[10px] font-bold leading-none text-green-600 dark:bg-green-900/30 dark:text-green-400">
          <Shield className="h-2.5 w-2.5" />
          MOD
        </span>
      )}

      {author.isPremium && (
        <span className="inline-flex items-center gap-0.5 rounded bg-yellow-100 px-1 py-0.5 text-[10px] font-bold leading-none text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400">
          <Crown className="h-2.5 w-2.5" />
          Premium
        </span>
      )}

      {features.showFlair && author.flair && (
        <span className="max-w-[120px] truncate rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground">
          {author.flair}
        </span>
      )}

      {comment.isPinned && (
        <span className="inline-flex items-center gap-0.5 rounded bg-green-100 px-1 py-0.5 text-[10px] font-bold leading-none text-green-600 dark:bg-green-900/30 dark:text-green-400">
          <Pin className="h-2.5 w-2.5" />
          Pinned
        </span>
      )}
    </div>
  );
}
