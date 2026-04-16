import * as React from "react";

import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import type { PostData } from "@/components/feed/type";
import {
  Discussion,
  type Comment,
  type DiscussionCallbacks,
} from "@/components/disscussion";
import {
  MAX_VISIBLE_COMMENT_DEPTH,
  ROOT_COMMENT_DEPTH,
} from "@/components/disscussion/discussion-utils";
import {
  useGetCommentsInfinite,
  useGetProfile,
} from "@/hooks/api";
import type { TEngagementCommentRecord } from "@/hooks/api/engagement/types";
import PostLoader from "@/app/social/_components/PostLoader";
import dynamic from "next/dynamic";
import {
  DiscussionCommentsSkeleton,
} from "@/components/disscussion/DiscussionSkeleton";
import { localStorageService } from "@/lib/localStorage";

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  loading: () => <PostLoader />,
  ssr: false,
});

const CommentNode = dynamic(
  () => import("@/components/disscussion").then((mod) => mod.CommentNode),
  {
    loading: () => <DiscussionCommentsSkeleton />,
    ssr: false,
  },
);

import { usePostCommentMutations } from "./usePostCommentMutations";
import { mapEngagementCommentToDiscussionComment } from "@/components/disscussion/discussion-utils";

export function PostComments({
  isAuthenticated = false,
  postId,
  post,
}: {
  isAuthenticated?: boolean;
  postId: string;
  post?: PostData;
}) {
  const { data: profileData } = useGetProfile();
  const {
    data: commentsData,
    isPending: isCommentsPending,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetCommentsInfinite(
    {
      targetId: postId,
      targetType: "post",
      length: 10,
    },
    !!postId,
  );
  const currentUserId =
    profileData?.id || localStorageService.getActiveUserId() || null;

  const {
    handleReply,
    handleEdit,
    handleDelete,
  } = usePostCommentMutations({
    postId,
    isAuthenticated,
    currentUserId,
    profileData: profileData!,
  });

  const mappedComments: Comment[] = React.useMemo(() => {
    if (!commentsData?.pages) {
      return [];
    }

    const allComments = commentsData.pages.flatMap((page) => page.data || []);

    return allComments.map((comment, index) =>
      mapEngagementCommentToDiscussionComment(
        comment as TEngagementCommentRecord,
        index,
      ),
    );
  }, [commentsData]);



  const handleLoadMore = React.useCallback(async () => {
    await fetchNextPage();
  }, [fetchNextPage]);

  const discussionCallbacks = React.useMemo<DiscussionCallbacks>(
    () => ({
      onReply: handleReply,
      onEdit: handleEdit,
      onDelete: handleDelete,
    }),
    [handleDelete, handleEdit, handleReply],
  );

  const FeedLoader = React.useCallback(() => {
    return (
      <div className="flex justify-center py-4">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary"></div>
          <span>Loading more items...</span>
        </div>
      </div>
    );
  }, []);

  return (
    <div className="w-full">
      {post && <CapconsPost className="border-t-0! border-b" data={post} />}

      <div className="w-full px-4 py-4 pb-6 sm:px-6 [&>div]:overflow-x-visible!">
        <Discussion
          callbacks={discussionCallbacks}
          comments={mappedComments}
          currentUserId={currentUserId}
          features={{
            maxDepth: MAX_VISIBLE_COMMENT_DEPTH,
            showAwards: false,
            showSave: false,
            showShare: false,
            showViewThread: false,
          }}
          isAuthenticated={isAuthenticated}
          isLoading={isCommentsPending && mappedComments.length === 0}
          renderComments={(comments) => (
            <InfiniteScroll
              className="pb-0 space-y-0 afdalfasdl [&>div]:space-y-0"
              endMessage={null}
              getItemKey={(comment) => comment.id}
              hasNextPage={Boolean(hasNextPage)}
              isLoading={isFetchingNextPage}
              items={comments}
              loader={FeedLoader}
              maxRenderedItems={40}
              onLoadMore={handleLoadMore}
              overscan={5}
              renderItem={(comment, index) => (
                <CommentNode
                  comment={comment}
                  depth={ROOT_COMMENT_DEPTH}
                  isFirst={index === 0}
                  isMainCommentLast={index === comments.length - 1}
                  key={comment.id}
                />
              )}
              threshold={200}
              virtualized={false}
              noItemsFound={
                <div className="py-2 text-center text-xs text-muted-foreground">
                  No comments yet
                </div>
              }
            />
          )}
        />
      </div>
    </div>
  );
}
