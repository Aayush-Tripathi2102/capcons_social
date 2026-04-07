import React from "react";
import { useDiscussion } from "./discussion-context";
import { CommentAuthor } from "./types";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "@/lib/utils";
import { UserCard } from "../feed/components/UserCard";

export function DiscussionAvatar({
  author,
  size = "md",
  className,
}: {
  author: CommentAuthor;
  size?: "sm" | "md";
  className?: string;
}) {
  console.log(author);
  const { callbacks, features } = useDiscussion();

  if (!features.showAvatar) {
    return null;
  }

  const customAvatar = features.renderAvatar(author);
  const sizeClass = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-sm";

  function handleClick() {
    callbacks.onProfileClick?.(author.id, author);
  }

  if (customAvatar) {
    return (
      <button
        className={cn("cursor-pointer shrink-0", className)}
        onClick={handleClick}
      >
        {customAvatar}
      </button>
    );
  }

  return (
    <button
      aria-label={`View ${author.name}'s profile`}
      className={cn("cursor-pointer shrink-0", className)}
      onClick={handleClick}
    >
      <UserCard slug={author.slug} authorType="user">
        <Avatar
          className={cn(
            "font-semibold ring-offset-1 ring-offset-background transition-all hover:ring-2 hover:ring-ring",
            sizeClass,
          )}
        >
          <AvatarImage alt={author.name} src={author.avatar} />
          <AvatarFallback>{author.name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      </UserCard>
    </button>
  );
}
