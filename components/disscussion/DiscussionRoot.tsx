"use client";

import { useCallback, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import { DiscussionContext } from "./discussion-context";
import { CommentNode } from "./DiscussionNode";
import { DiscussionCommentsSkeleton } from "./DiscussionSkeleton";
import {
  buildCommentMap,
  DEFAULT_FEATURES,
  ROOT_COMMENT_DEPTH,
} from "./discussion-utils";
import type { Comment, DiscussionProps, VoteType } from "./types";

export function DiscussionRoot({
  comments,
  callbacks = {},
  features = {},
  className,
  isAuthenticated = true,
  isLoading = false,
  currentUserId,
  showCollapsableIcon = true,
  renderComments,
}: DiscussionProps) {
  const mergedFeatures = useMemo(
    () => ({
      ...DEFAULT_FEATURES,
      ...features,
      showCollapseButton: showCollapsableIcon,
    }),
    [features, showCollapsableIcon],
  );
  const [voteState, setVoteStateMap] = useState<Map<string, VoteType>>(
    () => new Map(),
  );
  const [saveState, setSaveStateMap] = useState<Map<string, boolean>>(
    () => new Map(),
  );
  const [collapseState, setCollapseStateMap] = useState<Map<string, boolean>>(
    () => new Map(),
  );
  const [loadingState, setLoadingStateMap] = useState<Map<string, boolean>>(
    () => new Map(),
  );
  const [repliesState, setRepliesStateMap] = useState<Map<string, Comment[]>>(
    () => new Map(),
  );
  const [dynamicReplies, setDynamicReplies] = useState<Map<string, Comment[]>>(
    () => new Map(),
  );

  const commentMap = useMemo(() => buildCommentMap(comments), [comments]);

  const setVote = useCallback((id: string, vote: VoteType) => {
    setVoteStateMap((previous) => new Map(previous).set(id, vote));
  }, []);

  const setSave = useCallback((id: string, saved: boolean) => {
    setSaveStateMap((previous) => new Map(previous).set(id, saved));
  }, []);

  const setCollapse = useCallback((id: string, collapsed: boolean) => {
    setCollapseStateMap((previous) => new Map(previous).set(id, collapsed));
  }, []);

  const setLoading = useCallback((id: string, loading: boolean) => {
    setLoadingStateMap((previous) => new Map(previous).set(id, loading));
  }, []);

  const setReplies = useCallback((id: string, replies: Comment[]) => {
    setRepliesStateMap((previous) => new Map(previous).set(id, replies));
  }, []);

  const addReply = useCallback((parentId: string, reply: Comment) => {
    setDynamicReplies((previous) => {
      const nextReplies = previous.get(parentId) ?? [];

      return new Map(previous).set(parentId, [...nextReplies, reply]);
    });
  }, []);

  const contextValue = useMemo(
    () => ({
      callbacks,
      features: mergedFeatures,
      commentMap,
      voteState,
      saveState,
      collapseState,
      loadingState,
      repliesState,
      dynamicReplies,
      isAuthenticated,
      currentUserId,
      setVote,
      setSave,
      setCollapse,
      setLoading,
      setReplies,
      addReply,
    }),
    [
      addReply,
      callbacks,
      collapseState,
      commentMap,
      dynamicReplies,
      currentUserId,
      isAuthenticated,
      loadingState,
      mergedFeatures,
      repliesState,
      saveState,
      setCollapse,
      setLoading,
      setReplies,
      setSave,
      setVote,
      voteState,
    ],
  );

  return (
    <DiscussionContext.Provider value={contextValue}>
      <div className={cn("overflow-x-hidden", className)}>
        {isLoading && comments.length === 0 && <DiscussionCommentsSkeleton />}
        {(comments.length > 0 || !isLoading) &&
          (renderComments ? (
            renderComments(comments)
          ) : (
            <div className="space-y-0">
              {comments.map((comment, index) => (
                <CommentNode
                  comment={comment}
                  depth={ROOT_COMMENT_DEPTH}
                  isMainCommentLast={index === comments.length - 1}
                  isFirst={index === 0}
                  isLast={index === comments.length - 1}
                  key={comment.id}
                />
              ))}
            </div>
          ))}
      </div>
    </DiscussionContext.Provider>
  );
}
