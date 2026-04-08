import { cn } from "@/lib/utils";
import React, { useState } from "react";
import { useDiscussion } from "./discussion-context";
import { Comment } from "./types";
import { useTransitionAction } from "./useTransitionAction";
import { MetricValue } from "../feed/components/MetricValue";
import { Heart } from "lucide-react";
import { useToggleLike } from "@/hooks/api";

export function DiscussionVote({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { features, isAuthenticated} =
    useDiscussion();
  const [isLiked, setIsLiked] = useState(comment.isLiked);
  const [likeCount, setLikeCount] = useState(comment.likeCount);
  const { mutateAsync: likeFeed, isPending: isLikePending } = useToggleLike();
  const voteAction = useTransitionAction();

  if (!features.showVotes) {
    return null;
  }

  const handleLike = async () => {
    if (!isAuthenticated || voteAction.isPending || !comment.id) return;
    
    await likeFeed({
      target_id: comment.id,
      target_type: "comment",
      isLiked: !!isLiked,
    });
    setIsLiked((current) => !current);
    setLikeCount((current) => (isLiked ? current - 1 : current + 1));
  };

  return (
    <div className={cn("flex items-center gap-0.5 ml-[.15rem]", className)}>
      <button
        aria-label="like"
        type="button"
        className={cn(
          "flex gap-1 items-center text-xs cursor-pointer! [&:hover>svg]:stroke-red-500 [&:active>svg]:scale-130 ",
        )}
        onClick={() => handleLike()}
        disabled={isLikePending}
      >
        <Heart
          className={cn("h-3 w-3", isLiked && "fill-red-500 stroke-red-500 ")}
        />
        <MetricValue value={String(likeCount)} />
      </button>
    </div>
  );
}
