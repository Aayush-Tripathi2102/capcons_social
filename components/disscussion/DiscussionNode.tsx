"use client";

import dynamic from "next/dynamic";
import { ExternalLink, Minus } from "lucide-react";
import { useMemo, useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  useCommentReplies,
  type TEngagementCommentRecord,
} from "@/hooks/api/engagement";
import { cn } from "@/lib/utils";

import { DiscussionActions } from "./DiscussionActions";
import { DiscussionAuthPrompt } from "./DiscussionAuthPrompt";
import { DiscussionAuthorBar } from "./DiscussionAuthorBar";
import { DiscussionAvatar } from "./DiscussionAvatar";
import { DiscussionAwards } from "./DiscussionAwards";
import {
  DiscussionRepliesSkeleton,
} from "./DiscussionSkeleton";
import { DiscussionVote } from "./DiscussionVote";
import { useDiscussion } from "./discussion-context";
import { dedupeComments, getDepthColor } from "./discussion-utils";
import { useTransitionAction } from "./useTransitionAction";
import type { Comment } from "./types";

const LazyDiscussionReplyBox = dynamic(
  () =>
    import("./DiscussionReplyBox").then((module) => module.DiscussionReplyBox),
  {
    loading: () => (
      <div className="mt-2 h-28 rounded-lg border border-border/60 bg-muted/30" />
    ),
  },
);

function mapEngagementCommentToDiscussionComment(
  comment: TEngagementCommentRecord,
  fallbackIndex: number,
): Comment {
  return {
    id: comment.comment_id || comment._id || `comment-${fallbackIndex}`,
    author: {
      id: comment.author_id || "unknown",
      name: comment.author_name || comment.author?.name || "User",
      avatar: comment.author_pfp_url || comment.author?.avatar,
    },
    body: comment.text || comment.content || "",
    score: comment.likes || comment.likes_count || 0,
    createdAt: comment.created_at || new Date().toISOString(),
    replyCount: comment.replies_count ?? comment.replies?.length ?? 0,
  };
}

export function CommentNode({
  comment,
  depth = 0,
}: {
  comment: Comment;
  depth?: number;
}) {
  const {
    addReply,
    callbacks,
    collapseState,
    dynamicReplies,
    features,
    isAuthenticated,
    repliesState,
    setCollapse,
  } = useDiscussion();
  const replyAction = useTransitionAction();
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [showReplyPanel, setShowReplyPanel] = useState(false);

  const isCollapsed = collapseState.get(comment.id) ?? false;
  const depthColor = getDepthColor(depth);
  const isDepthLimitReached = depth >= features.maxDepth;
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;
  const useAccordion = depth < features.inlineRepliesFromDepth;
  const shouldFetchReplies =
    !isDepthLimitReached &&
    replyCount > 0 &&
    (useAccordion ? accordionOpen : true);

  const {
    fetchNextPage,
    hasNextPage,
    isFetching,
    isFetchingNextPage,
    isPending,
    replies: fetchedReplyRecords,
  } = useCommentReplies({
    commentId: comment.id,
    enabled: shouldFetchReplies,
    length: 5,
  });

  const fetchedReplies = useMemo(
    () =>
      fetchedReplyRecords.map((reply, index) =>
        mapEngagementCommentToDiscussionComment(
          reply as TEngagementCommentRecord,
          index,
        ),
      ),
    [fetchedReplyRecords],
  );
  const staticReplies = useMemo(
    () => repliesState.get(comment.id) ?? comment.replies ?? [],
    [comment.id, comment.replies, repliesState],
  );
  const optimisticReplies = useMemo(
    () => dynamicReplies.get(comment.id) ?? [],
    [comment.id, dynamicReplies],
  );
  const replies = useMemo(
    () =>
      dedupeComments([
        ...(fetchedReplies.length > 0 ? fetchedReplies : staticReplies),
        ...optimisticReplies,
      ]),
    [fetchedReplies, optimisticReplies, staticReplies],
  );
  const hasReplies = replyCount > 0 || replies.length > 0;
  const shouldRenderReplies = !isDepthLimitReached && hasReplies;
  const showReplyButton = !isDepthLimitReached;
  const showRepliesSkeleton = shouldFetchReplies && isPending && replies.length === 0;

  function toggleCollapse() {
    const nextCollapsed = !isCollapsed;

    setCollapse(comment.id, nextCollapsed);
    callbacks.onCollapse?.(comment.id, nextCollapsed);
  }

  function handleRepliesToggle(nextValue: string[]) {
    setAccordionOpen(nextValue.length > 0);
  }

  async function handleReplySubmit(content: string) {
    const result = await callbacks.onReply?.(comment.id, content, comment);

    if (!result) {
      return;
    }

    addReply(comment.id, result);

    if (useAccordion) {
      setAccordionOpen(true);
    }
  }

  if (comment.isDeleted) {
    return (
      <div className={cn("py-1", depth > 0 && "mt-2")}>
        <p className="text-xs italic text-muted-foreground">[deleted]</p>
      </div>
    );
  }

  if (comment.isRemoved) {
    return (
      <div className={cn("py-1", depth > 0 && "mt-2")}>
        <p className="text-xs italic text-muted-foreground">
          [removed by moderator]
        </p>
      </div>
    );
  }

  if (isCollapsed && features.collapsible) {
    return (
      <div
        className={cn(
          "flex cursor-pointer items-center gap-2 rounded px-1 py-1 select-none hover:bg-muted/50",
          depth > 0 && "mt-2",
        )}
        onClick={toggleCollapse}
        onKeyDown={(event) => event.key === "Enter" && toggleCollapse()}
        role="button"
        tabIndex={0}
      >
        <div
          className="min-h-[1rem] w-0.5 self-stretch rounded-full opacity-60"
          style={{ backgroundColor: depthColor }}
        />

        {features.showAvatar && (
          <div
            aria-hidden
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted-foreground/20 text-[10px] font-semibold text-foreground"
          >
            {comment.author.name.charAt(0).toUpperCase()}
          </div>
        )}

        <span className="truncate text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">
            {comment.author.name}
          </span>
          {" · "}
          {features.scoreFormat(comment.score)} points
          {hasReplies &&
            ` · ${replyCount || replies.length} ${(replyCount || replies.length) === 1 ? "reply" : "replies"} hidden`}
        </span>

        <Minus className="ml-auto h-3 w-3 shrink-0 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className={cn("group/node flex gap-2", depth > 0 && "mt-2")}>
      <div className="flex shrink-0 flex-col items-center gap-1">
        <DiscussionAvatar author={comment.author} />

        {features.collapsible && (
          <button
            aria-label="Collapse thread"
            className="min-h-[1.5rem] w-0.5 flex-1 cursor-pointer rounded-full transition-opacity hover:opacity-40 active:opacity-20"
            onClick={toggleCollapse}
            style={{ backgroundColor: depthColor }}
            title="Collapse thread"
          />
        )}
      </div>

      <div className="min-w-0 flex-1 pb-1">
        <div className="flex flex-wrap items-center gap-2">
          <DiscussionAuthorBar comment={comment} />
          <DiscussionAwards comment={comment} />
        </div>

        <div className="mt-1 break-words text-sm leading-relaxed text-foreground">
          {features.renderBody(comment.body, comment)}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          <DiscussionVote comment={comment} />
          <DiscussionActions
            canReply={showReplyButton}
            comment={comment}
            onReplyClick={() => setShowReplyPanel((current) => !current)}
          />
        </div>

        {showReplyPanel &&
          (isAuthenticated ? (
            <LazyDiscussionReplyBox
              authorName={comment.author.name}
              onClose={() => setShowReplyPanel(false)}
              onSubmit={(content) =>
                replyAction.run(async () => {
                  await handleReplySubmit(content);
                  setShowReplyPanel(false);
                })
              }
            />
          ) : (
            <DiscussionAuthPrompt />
          ))}

        {shouldRenderReplies && (
          <>
            {useAccordion ? (
              <Accordion
                className="mt-1"
                onValueChange={handleRepliesToggle}
                value={accordionOpen ? ["replies"] : []}
              >
                <AccordionItem className="border-none" value="replies">
                  <AccordionTrigger className="py-0.5 text-xs font-medium text-primary hover:underline">
                    {accordionOpen ? (
                      <span>
                        Hide {replyCount || replies.length}{" "}
                        {(replyCount || replies.length) === 1
                          ? "reply"
                          : "replies"}
                      </span>
                    ) : (
                      <span>
                        View {replyCount || replies.length}{" "}
                        {(replyCount || replies.length) === 1
                          ? "reply"
                          : "replies"}
                      </span>
                    )}
                  </AccordionTrigger>

                  <AccordionContent className="pb-0">
                    {showRepliesSkeleton ? (
                      <DiscussionRepliesSkeleton />
                    ) : (
                      <div>
                        {replies.map((reply) => (
                          <CommentNode
                            comment={reply}
                            depth={depth + 1}
                            key={reply.id}
                          />
                        ))}

                        {hasNextPage && (
                          <Button
                            className="mt-3"
                            disabled={isFetchingNextPage}
                            onClick={() => void fetchNextPage()}
                            size="sm"
                            variant="outline"
                          >
                            {isFetchingNextPage
                              ? "Loading more replies..."
                              : "Show more replies"}
                          </Button>
                        )}

                        {isFetching && !isPending && (
                          <DiscussionRepliesSkeleton className="pt-3" count={2} />
                        )}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : (
              <div className="mt-1">
                {showRepliesSkeleton ? (
                  <DiscussionRepliesSkeleton />
                ) : (
                  <>
                    {replies.map((reply) => (
                      <CommentNode
                        comment={reply}
                        depth={depth + 1}
                        key={reply.id}
                      />
                    ))}

                    {hasNextPage && (
                      <Button
                        className="mt-3"
                        disabled={isFetchingNextPage}
                        onClick={() => void fetchNextPage()}
                        size="sm"
                        variant="outline"
                      >
                        {isFetchingNextPage
                          ? "Loading more replies..."
                          : "Show more replies"}
                      </Button>
                    )}

                    {isFetching && !isPending && (
                      <DiscussionRepliesSkeleton className="pt-3" count={2} />
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}

        {isDepthLimitReached && hasReplies && (
          <button
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            onClick={() => callbacks.onViewThread?.(comment.id, comment)}
          >
            <ExternalLink className="h-3 w-3" />
            Continue this thread →
          </button>
        )}
      </div>
    </div>
  );
}
