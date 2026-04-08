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
    isEdited: Boolean(comment.edited_at),
    replyCount: comment.replies_count ?? comment.replies?.length ?? 0,
    isLiked: comment.is_liked || false,
    likeCount: comment.likes_count || 0,
  };
}

export function CommentNode({
  comment,
  depth = 0,
  hasSameDepthSuccessor,
  isMainCommentLast,
  isFirst,
  isLast,
}: {
  comment: Comment;
  depth?: number;
  hasSameDepthSuccessor?: boolean;
  isMainCommentLast?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  const {
    addReply,
    callbacks,
    collapseState,
    currentUserId,
    dynamicReplies,
    features,
    isAuthenticated,
    repliesState,
    setCollapse,
  } = useDiscussion();
  const replyAction = useTransitionAction();
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [editedBody, setEditedBody] = useState<string | null>(null);
  const [isDeletedLocally, setIsDeletedLocally] = useState(false);
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [showReplyPanel, setShowReplyPanel] = useState(false);

  const isCollapsed = collapseState.get(comment.id) ?? false;
  const isDepthLimitReached = depth >= features.maxDepth;
  const isMainComment = depth === ROOT_COMMENT_DEPTH;
  const renderRepliesAtCurrentDepth = isDepthLimitReached;
  const hasFollowingNodesAtSameDepth =
    hasSameDepthSuccessor ?? isLast === false;
  const nextDepth = isDepthLimitReached
    ? depth
    : Math.min(depth + 1, features.maxDepth);
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;
  const useAccordion =
    depth < features.inlineRepliesFromDepth && !renderRepliesAtCurrentDepth;
  const shouldFetchReplies =
    replyCount > 0 && (useAccordion ? accordionOpen : true);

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
  const shouldRenderReplies = hasReplies;
  const showReplyButton = true;
  const hasMultipleFlatRepliesAtLastDepth =
    renderRepliesAtCurrentDepth && replies.length > 1;
  const showRepliesSkeleton =
    shouldFetchReplies && isPending && replies.length === 0;
  const showThreadRail = depth >= ROOT_COMMENT_DEPTH;
  const showCollapsableIcon = features.showCollapseButton;
  const showCollapseRail =
    features.collapsible && (hasReplies || hasMultipleFlatRepliesAtLastDepth);
  const shouldContinueRail = isMainComment
    ? !isMainCommentLast
    : hasFollowingNodesAtSameDepth ||
      (renderRepliesAtCurrentDepth &&
        !isMainCommentLast &&
        !isCollapsed &&
        shouldRenderReplies);
  const showCollapsedRailIcon =
    showCollapsableIcon && (isCollapsed);
  const canEditComment = Boolean(
    callbacks.onEdit &&
      currentUserId &&
      isAuthenticated &&
      currentUserId === comment.author.id,
  );
  const canDeleteComment = Boolean(
    callbacks.onDelete &&
      currentUserId &&
      isAuthenticated &&
      currentUserId === comment.author.id,
  );
  const railLineLeftClass = isMainComment ? "left-[1rem]" : "left-2";
  const railToggleHitboxLeftClass = isMainComment ? "left-[1rem]" : "left-2";
  const railToggleButtonPositionClass = isMainComment
    ? "top-1/2 left-[1rem] -translate-y-1/2"
    : "top-1.5 left-2.5";
  const railToggleButtonPositionClassPlus = isMainComment
    ? "top-[5.5rem]! left-[1rem]! -translate-y-1/2!"
    : "top-1.5 left-2.5";
  const displayComment = useMemo(
    () => ({
      ...comment,
      body: editedBody ?? comment.body,
      isDeleted: comment.isDeleted || isDeletedLocally,
      isEdited: comment.isEdited || editedBody !== null,
    }),
    [comment, editedBody, isDeletedLocally],
  );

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

  async function handleEditSubmit(content: string) {
    const trimmedContent = content.trim();

    if (!trimmedContent || !canEditComment || !callbacks.onEdit) {
      return;
    }

    if (trimmedContent === displayComment.body.trim()) {
      setShowEditPanel(false);
      return;
    }

    await callbacks.onEdit(comment.id, trimmedContent, displayComment);
    setEditedBody(trimmedContent);
    setShowEditPanel(false);
  }

  async function handleDeleteClick() {
    if (!canDeleteComment || !callbacks.onDelete || displayComment.isDeleted) {
      return;
    }

    await callbacks.onDelete(comment.id, displayComment);
    setShowEditPanel(false);
    setShowReplyPanel(false);
    setIsDeletedLocally(true);
  }

  const replyNodes = replies.map((reply, index) => (
    <CommentNode
      comment={reply}
      depth={nextDepth}
      hasSameDepthSuccessor={
        renderRepliesAtCurrentDepth
          ? index < replies.length - 1 || hasFollowingNodesAtSameDepth
          : undefined
      }
      isMainCommentLast={isMainCommentLast}
      isFirst={index === 0}
      isLast={index === replies.length - 1}
      key={reply.id}
    />
  ));

  function renderReplies() {
    if (!shouldRenderReplies) {
      return null;
    }

    if (useAccordion) {
      return (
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
                  {(replyCount || replies.length) === 1 ? "reply" : "replies"}
                </span>
              ) : (
                <span>
                  View {replyCount || replies.length}{" "}
                  {(replyCount || replies.length) === 1 ? "reply" : "replies"}
                </span>
              )}
            </AccordionTrigger>

            <AccordionContent className="pb-0">
              {showRepliesSkeleton ? (
                <DiscussionRepliesSkeleton />
              ) : (
                <div>
                  {replyNodes}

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
      );
    }

    return (
      <div className="mt-1">
        {showRepliesSkeleton ? (
          <DiscussionRepliesSkeleton />
        ) : (
          <>
            {replyNodes}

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
    );
  }

  const inlineReplies = renderRepliesAtCurrentDepth ? null : renderReplies();
  const overflowReplies = renderRepliesAtCurrentDepth ? renderReplies() : null;

  if (displayComment.isDeleted) {
    return (
      <div className={cn("py-1", showThreadRail && "mt-2 pl-9")}>
        <p className="text-xs italic text-muted-foreground">[deleted]</p>
      </div>
    );
  }

  if (displayComment.isRemoved) {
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
          isMainComment && "mt-0! p-0! py-8!",
          showThreadRail && "first:mt-0 pl-9",
        )}
      >
        {showThreadRail && (
          <>
            {isMainComment ? (
              <div
                aria-hidden
                data-comment-rail="main-line"
                className={cn(
                  "pointer-events-none absolute top-0 bottom-0 w-px bg-zinc-200 dark:bg-neutral-700 duration-300 hover:bg-primary!",
                  railLineLeftClass,
                  isMainCommentLast && "hidden",
                )}
              />
            ) : (
              <div
                aria-hidden
                data-comment-rail="nested-line"
                className={cn(
                  "pointer-events-none absolute top-0 bottom-0 w-px bg-zinc-200 dark:bg-neutral-700 duration-300  hover:bg-primary!",
                  railLineLeftClass,
                  !shouldContinueRail && "hidden",
                )}
              />
            )}
            {!isMainComment && (
              <div
                aria-hidden
                data-comment-rail="nested-corner"
                className={cn(
                  "pointer-events-none absolute left-2 w-5 rounded-bl-2xl border-b border-l border-zinc-200 dark:border-neutral-700 duration-300  hover:border-primary!",
                  isFirst ? "-top-2 h-8" : "-top-14 h-20",
                )}
              />
            )}
          </>
        )}

        {showCollapseRail && showThreadRail && !showCollapsableIcon && (
          <button
            aria-label="Toggle thread"
            className={cn(
              "absolute top-0 bottom-0 z-8 w-5 -translate-x-1/2 cursor-pointer rounded-full",
              railToggleHitboxLeftClass,
            )}
            onClick={(event) => {
              event.stopPropagation();
              toggleCollapse();
            }}
            title="Toggle thread"
            type="button"
          />
        )}

        {showCollapseRail && showCollapsedRailIcon && (
          <button
            aria-label="Expand thread"
            className={cn(
              "absolute z-10 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-zinc-500 bg-background text-zinc-500 shadow-sm cursor-pointer",
              railToggleButtonPositionClassPlus,
            )}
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
          className="flex cursor-pointer items-start gap-2 rounded-lg px-1 py-2 text-left select-none hover:bg-muted/80"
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
            <span className="text-primary text-xs!">
              {hasReplies &&
                `${replyCount || replies.length} ${(replyCount || replies.length) === 1 ? "reply" : "replies"} hidden`}
            </span>
            <div className="text-primary text-xs">
              @{comment.author.slug}
            </div>{" "}
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "group/node relative",
          isMainComment && "mt-0! p-0!",
          showThreadRail && "first:mt-0 pl-9",
        )}
      >
        {showThreadRail && (
          <>
            {isMainComment ? (
              <div
                aria-hidden
                data-comment-rail="main-line"
                className={cn(
                  "pointer-events-none absolute top-0 bottom-0 w-px bg-zinc-200 dark:bg-neutral-700 duration-300 hover:bg-primary! z-5",
                  railLineLeftClass,
                  isMainCommentLast && "hidden",
                )}
              />
            ) : (
              <div
                aria-hidden
                data-comment-rail="nested-line"
                className={cn(
                  "pointer-events-none absolute top-0 bottom-0 w-px bg-zinc-200 dark:bg-neutral-700 duration-300 hover:bg-primary! z-5",
                  railLineLeftClass,
                  !shouldContinueRail && "hidden",
                )}
              />
            )}
            {!isMainComment && (
              <div
                aria-hidden
                data-comment-rail="nested-corner"
                className={cn(
                  "pointer-events-none absolute left-2 w-5 rounded-bl-2xl border-b border-l border-zinc-200 dark:border-neutral-700 duration-300 hover:border-border!",
                  isFirst ? "-top-2 h-8" : "-top-14 h-20",
                )}
              />
            )}
          </>
        )}

        {showCollapseRail && showThreadRail && !showCollapsableIcon && (
          <button
            aria-label="Toggle thread"
            className={cn(
              "absolute top-0 bottom-0 z-8 w-5 -translate-x-1/2 cursor-pointer rounded-full",
              railToggleHitboxLeftClass,
            )}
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
            className={cn(
              "absolute z-10 flex size-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-zinc-500 bg-background text-zinc-500 shadow-sm cursor-pointer",
              railToggleButtonPositionClass,
            )}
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
            <DiscussionAvatar
              author={comment.author}
              className="bg-background"
            />
          </div>

          <div className="min-w-0 flex-1 pb-2">
            <div className="flex flex-wrap items-center gap-2">
              <DiscussionAuthorBar comment={displayComment} />
              <DiscussionAwards comment={displayComment} />
            </div>

            <div className="mt-1 wrap-break-word text-sm leading-relaxed text-foreground">
              {features.renderBody(displayComment.body, displayComment)}
            </div>

            <div className="mt-2 flex flex-nowrap items-center gap-1">
              <DiscussionVote comment={displayComment} />
              <DiscussionActions
                canReply={showReplyButton}
                comment={displayComment}
                onDeleteClick={() => {
                  void handleDeleteClick();
                }}
                onEditClick={() => {
                  setShowReplyPanel(false);
                  setShowEditPanel(true);
                }}
                onReplyClick={() => {
                  setShowEditPanel(false);
                  setShowReplyPanel((current) => !current);
                }}
              />
            </div>

            {showEditPanel && canEditComment && (
              <LazyDiscussionReplyBox
                ariaLabel={`Edit comment by ${comment.author.name}`}
                authorName={comment.author.name}
                initialValue={displayComment.body}
                onClose={() => setShowEditPanel(false)}
                onSubmit={handleEditSubmit}
                placeholder="Edit your comment..."
                submitLabel="Save"
              />
            )}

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

            {inlineReplies}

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
      {overflowReplies}
    </>
  );
}
