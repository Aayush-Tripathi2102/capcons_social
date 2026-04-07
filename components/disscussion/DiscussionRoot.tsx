"use client";

import { useCallback, useId, useMemo, useState } from "react";

import { cn } from "@/lib/utils";

import { DiscussionContext } from "./discussion-context";
import { CommentNode } from "./DiscussionNode";
import { DiscussionCommentsSkeleton } from "./DiscussionSkeleton";
import { buildCommentMap, DEFAULT_FEATURES } from "./discussion-utils";
import type { Comment, DiscussionProps, VoteType } from "./types";
import { InfiniteScroll } from "../feed/components/InfiniteScroll";

export function DiscussionRoot({
  comments,
  callbacks = {},
  features = {},
  className,
  isAuthenticated = true,
  isLoading = false,
  hasNextPage = false,
  onLoadMore = () => {},
  loader,
  postContainerHeight,
}: DiscussionProps) {
  const scrollContainerId = `discussion-scroll-${useId().replace(/:/g, "")}`;
  const mergedFeatures = useMemo(
    () => ({ ...DEFAULT_FEATURES, ...features }),
    [features],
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
      <div
        className={cn(" overflow-x-hidden", className)}
        // style={{
        //   maxHeight: `calc(100vh - ${postContainerHeight}px)`,
        // }}
        id={scrollContainerId}
      >
        {isLoading && comments.length === 0 && <DiscussionCommentsSkeleton />}
        <InfiniteScroll
          estimateSize={() => 20}
          endMessage={null}
          getItemKey={(comment) => comment.id}
          hasNextPage={hasNextPage}
          isLoading={isLoading}
          items={comments}
          loader={loader}
          maxRenderedItems={40}
          onLoadMore={onLoadMore}
          overscan={5}
          renderItem={(comment) => (
            <CommentNode comment={comment} depth={0} key={comment.id} />
          )}
          className="scrollbar-hidden! pb-0!"
          scrollableTarget={scrollContainerId}
          threshold={100}
          virtualized={false}
        />
      </div>
    </DiscussionContext.Provider>
  );
}
