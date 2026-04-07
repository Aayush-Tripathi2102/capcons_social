"use client";

import dynamic from "next/dynamic";
import { Minus, Plus } from "lucide-react";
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
import { DiscussionRepliesSkeleton } from "./DiscussionSkeleton";
import { DiscussionVote } from "./DiscussionVote";
import { useDiscussion } from "./discussion-context";
import { dedupeComments, ROOT_COMMENT_DEPTH } from "./discussion-utils";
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
  parentId?: string,
): Comment {
  return {
    id: comment.comment_id || comment._id || `comment-${fallbackIndex}`,
    parentId,
    author: {
      id: comment.author_id || "unknown",
      name: comment.author_name || comment.author?.name || "User",
      avatar: comment.author_pfp_url || comment.author?.avatar,
      slug: comment.author_slug || "",
    },
    body: comment.text || comment.content || "",
    score: comment.likes_count || 0,
    createdAt: comment.created_at || new Date().toISOString(),
    replyCount: comment.replies_count ?? comment.replies?.length ?? 0,
    isLiked: comment.is_liked || false,
    likeCount: comment.likes_count || 0,
  };
}

export function CommentNode({
  comment,
  depth = 0,
  isFirst,
  isLast,
}: {
  comment: Comment;
  depth?: number;
  isFirst?: boolean;
  isLast?: boolean;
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
          comment.id,
        ),
      ),
    [comment.id, fetchedReplyRecords],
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
  const showRepliesSkeleton =
    shouldFetchReplies && isPending && replies.length === 0;
  const showThreadRail = depth > ROOT_COMMENT_DEPTH;
  const showCollapsableIcon = features.showCollapseButton;
  const showCollapseRail =
    features.collapsible && hasReplies && depth > ROOT_COMMENT_DEPTH;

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
      <div className={cn("py-1", showThreadRail && "mt-2 pl-9")}>
        <p className="text-xs italic text-muted-foreground">[deleted]</p>
      </div>
    );
  }

  if (comment.isRemoved) {
    return (
      <div className={cn("py-1", showThreadRail && "mt-2 pl-9")}>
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
          "group/node relative",
          showThreadRail && "first:mt-3 pl-9",
        )}
      >
        {showThreadRail && (
          <>
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute top-0 bottom-0 left-2 w-px bg-border dark:bg-neutral-700 duration-300 hover:bg-primary!",
                isLast && "hidden",
              )}
            />
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute left-2 w-5 rounded-bl-2xl border-b border-l border-border dark:border-neutral-700 duration-300 hover:border-border!",
                isFirst ? "-top-2 h-8" : "-top-14 h-20",
              )}
            />
          </>
        )}

        {showCollapseRail && showThreadRail && (
          <button
            aria-label="Toggle thread"
            className="absolute top-0 bottom-0 left-2 z-8 w-5 -translate-x-1/2 cursor-pointer rounded-full"
            onClick={(event) => {
              event.stopPropagation();
              toggleCollapse();
            }}
            title="Toggle thread"
            type="button"
          />
        )}

        {showCollapseRail && showCollapsableIcon && (
          <button
            aria-label="Expand thread"
            className="absolute top-1.5 left-2.5 z-8 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-zinc-500 bg-background text-zinc-500 shadow-sm cursor-pointer"
            onClick={(event) => {
              event.stopPropagation();
              toggleCollapse();
            }}
            title="Expand thread"
            type="button"
          >
            <Plus className="h-2.5 w-2.5" />
          </button>
        )}

        <div
          className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-2 text-left select-none hover:bg-muted/50"
          onClick={toggleCollapse}
          onKeyDown={(event) => event.key === "Enter" && toggleCollapse()}
          role="button"
          tabIndex={0}
        >
          {features.showAvatar && (
            <DiscussionAvatar
              author={comment.author}
              className="relative z-8 bg-transparent"
              size="sm"
            />
          )}

          <span className="truncate text-xs text-muted-foreground">
            <span className="font-semibold text-sm text-foreground">
              {comment.author.name}
            </span>{" "}
            &bull;{" "}
            {/* {features.scoreFormat(comment.score)} points &bull;{" "} */}
            {hasReplies &&
              `${replyCount || replies.length} ${(replyCount || replies.length) === 1 ? "reply" : "replies"} hidden`}
            <div className="text-primary text-xs">@{comment.author.slug}</div>{" "}
          </span>

          {showCollapseRail && showCollapsableIcon && (
            <Plus className="ml-auto mr-2 size-3 shrink-0 text-muted-foreground" />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("group/node relative", showThreadRail && "first:mt-3 pl-9")}
    >
      {showThreadRail && (
        <>
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-0 bottom-0 left-2 w-px bg-border dark:bg-neutral-700 duration-300 hover:bg-primary! z-5",
              isLast && "hidden",
            )}
          />
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute left-2 w-5 rounded-bl-2xl border-b border-l border-border dark:border-neutral-700 duration-300 hover:border-border!",
              isFirst ? "-top-2 h-8" : "-top-15 h-20",
            )}
          />
        </>
      )}

      {showCollapseRail && showThreadRail && (
        <button
          aria-label="Toggle thread"
          className="absolute top-0 bottom-0 left-4 z-8 w-5 -translate-x-1/2 cursor-pointer rounded-full"
          onClick={(event) => {
            event.stopPropagation();
            toggleCollapse();
          }}
          title="Toggle thread"
          type="button"
        />
      )}

      {showCollapseRail && showThreadRail && showCollapsableIcon && (
        <button
          aria-label="Collapse thread"
          className="absolute top-1.5 left-2.5 z-8 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-zinc-500 bg-background text-zinc-500 shadow-sm cursor-pointer"
          onClick={(event) => {
            event.stopPropagation();
            toggleCollapse();
          }}
          title="Collapse thread"
          type="button"
        >
          <Minus className="h-2.5 w-2.5" />
        </button>
      )}

      <div className="flex gap-3">
        <div className="relative z-8 flex shrink-0 flex-col items-center gap-2">
          <DiscussionAvatar author={comment.author} className="bg-background" />
        </div>

        <div className="min-w-0 flex-1 pb-2">
          <div className="flex flex-wrap items-center gap-2">
            <DiscussionAuthorBar comment={comment} />
            <DiscussionAwards comment={comment} />
          </div>

          <div className="mt-1 wrap-break-word text-sm leading-relaxed text-foreground">
            {features.renderBody(comment.body, comment)}
          </div>

          <div className="mt-2 flex flex-nowrap items-center gap-1">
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
                          {replies.map((reply, i) => (
                            <CommentNode
                              comment={reply}
                              depth={depth + 1}
                              isFirst={i === 0}
                              isLast={i === replies.length - 1}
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
                            <DiscussionRepliesSkeleton
                              className="pt-3"
                              count={2}
                            />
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
                      {replies.map((reply, i) => (
                        <CommentNode
                          comment={reply}
                          depth={depth + 1}
                          isFirst={i === 0}
                          isLast={i === replies.length - 1}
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

          {/* {isDepthLimitReached && hasReplies && (
            <button
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              onClick={() => callbacks.onViewThread?.(comment.id, comment)}
            >
              <ExternalLink className="h-3 w-3" />
              Continue this thread →
            </button>
          )} */}
        </div>
      </div>
    </div>
  );
}
