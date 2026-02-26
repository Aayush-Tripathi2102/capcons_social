"use client";

import Image from "next/image";
import {
  LucideIcon,
  Heart,
  MessageCircle,
  Repeat2,
  Bookmark,
  Share,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { toastManager } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/format";
import { likePost } from "@/lib/api/profile.api";
import type { PostPreview } from "@/lib/types/profile.types";

interface PostCardProps {
  post: PostPreview;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="flex gap-[0.75rem] p-[1rem] border-b border-border hover:bg-bg-secondary/50 transition-colors duration-150 cursor-pointer">
      <Avatar className="w-[2.5rem] h-[2.5rem] shrink-0">
        <AvatarImage src="" alt="Author" />
        <AvatarFallback>A</AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-[0.25rem] flex-1">
        <div className="flex items-center gap-[0.25rem] text-[0.9375rem]">
          <span className="font-bold text-text-primary">Author Name</span>
          <span className="text-text-secondary">@handle · 2h</span>
        </div>

        <p className="text-[0.9375rem] leading-[1.3125rem] text-text-primary whitespace-pre-wrap">
          {post.content}
        </p>

        {post.mediaUrls && post.mediaUrls.length > 0 && (
          <div className="mt-[0.75rem] rounded-[1rem] overflow-hidden border border-border">
            <Image
              src={post.mediaUrls[0]}
              alt="Media"
              width={600} // next/image requires px integers
              height={400} // next/image requires px integers
              className="w-full h-auto object-cover"
            />
          </div>
        )}

        <PostCardActions post={post} />
      </div>
    </article>
  );
}

function PostCardActions({ post }: { post: PostPreview }) {
  const queryClient = useQueryClient();

  const likeMutation = useMutation({
    mutationFn: () => likePost(post.id),
    onMutate: async () => {
      // Optimistic logic would go here
      return { previous: null };
    },
    onError: () => {
      toastManager.add({ title: "Failed to like post" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["feed"] });
    },
  });

  interface Action {
    icon: LucideIcon;
    count: number;
    color: string;
    active?: boolean;
    activeColor?: string;
    onClick?: () => void;
  }

  const actions: Action[] = [
    {
      icon: MessageCircle,
      count: post.repliesCount,
      color: "hover:text-brand hover:bg-brand/10",
    },
    {
      icon: Repeat2,
      count: post.retweetsCount,
      color: "hover:text-success hover:bg-success/10",
    },
    {
      icon: Heart,
      count: post.likesCount,
      active: post.isLikedByViewer,
      color: "group-hover:text-danger group-hover:bg-danger/10",
      activeColor: "text-danger fill-danger",
      onClick: () => likeMutation.mutate(),
    },
    {
      icon: Bookmark,
      count: post.bookmarksCount,
      color: "hover:text-brand hover:bg-brand/10",
    },
  ];

  return (
    <div className="flex justify-between mt-[0.75rem] -ml-[0.5rem] max-w-[26.5rem]">
      {actions.map((action, i) => (
        <button
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            action.onClick?.();
          }}
          className={cn(
            "flex items-center gap-[0.375rem] group min-w-[2.75rem] min-h-[2.125rem] px-[0.5rem] rounded-full transition-colors duration-150",
            action.color,
          )}
        >
          <action.icon
            className={cn(
              "w-[1.125rem] h-[1.125rem] text-text-secondary",
              action.active && action.activeColor,
            )}
          />
          {action.count > 0 && (
            <span
              className={cn(
                "text-[0.8125rem] text-text-secondary tabular-nums",
                action.active && "text-danger",
              )}
            >
              {formatNumber(action.count)}
            </span>
          )}
        </button>
      ))}
      <button className="flex items-center justify-center w-[2.125rem] h-[2.125rem] rounded-full text-text-secondary hover:text-brand hover:bg-brand/10 transition-colors duration-150">
        <Share className="w-[1.125rem] h-[1.125rem]" />
      </button>
    </div>
  );
}

PostCard.Skeleton = function PostCardSkeleton() {
  return (
    <div className="flex gap-[0.75rem] p-[1rem] border-b border-border">
      <Skeleton className="w-[2.5rem] h-[2.5rem] rounded-full shrink-0" />
      <div className="flex flex-col gap-[0.5rem] flex-1">
        <Skeleton className="h-[0.875rem] w-[55%] rounded-[0.25rem]" />
        <div className="flex flex-col gap-[0.25rem]">
          <Skeleton className="h-[0.875rem] w-full rounded-[0.25rem]" />
          <Skeleton className="h-[0.875rem] w-[75%] rounded-[0.25rem]" />
        </div>
      </div>
    </div>
  );
};
