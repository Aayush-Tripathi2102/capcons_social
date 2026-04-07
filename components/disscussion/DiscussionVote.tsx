import { cn } from "@/lib/utils";
import { ArrowUp, ArrowDown } from "lucide-react";
import React, { useState } from "react";
import { useDiscussion } from "./discussion-context";
import { Comment, VoteType } from "./types";
import { useTransitionAction } from "./useTransitionAction";

export function DiscussionVote({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { callbacks, features, isAuthenticated, setVote, voteState } =
    useDiscussion();
  const voteAction = useTransitionAction();
  const [optimisticScore, setOptimisticScore] = useState<number | null>(null);

  if (!features.showVotes) {
    return null;
  }

  const currentVote = voteState.get(comment.id) ?? comment.userVote ?? null;
  const score = optimisticScore ?? comment.score;
  const formattedScore = features.showScore
    ? features.scoreFormat(score)
    : null;

  function handleVote(nextType: VoteType) {
    if (!isAuthenticated || voteAction.isPending) {
      return;
    }

    const nextVote = currentVote === nextType ? null : nextType;
    const previousScore = optimisticScore ?? comment.score;
    const delta =
      (nextVote === "up" ? 1 : nextVote === "down" ? -1 : 0) -
      (currentVote === "up" ? 1 : currentVote === "down" ? -1 : 0);

    setOptimisticScore(previousScore + delta);
    setVote(comment.id, nextVote);

    void voteAction.run(async () => {
      try {
        await callbacks.onVote?.(comment.id, nextVote, comment);
      } catch {
        setVote(comment.id, currentVote);
        setOptimisticScore(null);
      }
    });
  }

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <button
        aria-label="Upvote"
        className={cn(
          "rounded p-1 transition-colors disabled:opacity-50",
          currentVote === "up"
            ? "text-orange-500"
            : "text-muted-foreground hover:bg-muted hover:text-orange-400",
        )}
        disabled={!isAuthenticated || voteAction.isPending}
        onClick={() => handleVote("up")}
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      {formattedScore !== null && (
        <span
          className={cn(
            "min-w-[1.5rem] text-center text-xs font-bold tabular-nums",
            currentVote === "up" && "text-orange-500",
            currentVote === "down" && "text-blue-500",
            currentVote === null && "text-muted-foreground",
          )}
        >
          {formattedScore}
        </span>
      )}

      <button
        aria-label="Downvote"
        className={cn(
          "rounded p-1 transition-colors disabled:opacity-50",
          currentVote === "down"
            ? "text-blue-500"
            : "text-muted-foreground hover:bg-muted hover:text-blue-400",
        )}
        disabled={!isAuthenticated || voteAction.isPending}
        onClick={() => handleVote("down")}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
    </div>
  );
}