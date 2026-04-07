import * as React from "react";

import {
  Discussion,
  type Comment,
  type DiscussionCallbacks,
} from "@/components/disscussion";
import {
  useCreateComment,
  useGetCommentsInfinite,
  useGetProfile,
} from "@/hooks/api";
import type { TEngagementCommentRecord } from "@/hooks/api/engagement/types";
import { localStorageService } from "@/lib/localStorage";

function createClientReplyId() {
  return `reply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mapCommentRecordToDiscussionComment(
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

export function PostComments({
  isAuthenticated = false,
  postId,
  postContainerHeight,
}: {
  isAuthenticated?: boolean;
  postId: string;
  postContainerHeight?: number;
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
  const { mutateAsync: createComment } = useCreateComment();
  const [isReplyPending, startReplyTransition] = React.useTransition();


  const mappedComments: Comment[] = React.useMemo(() => {
    if (!commentsData?.pages) {
      return [];
    }

    const allComments = commentsData.pages.flatMap((page) => page.data || []);

    return allComments.map((comment, index) =>
      mapCommentRecordToDiscussionComment(
        comment as TEngagementCommentRecord,
        index,
      ),
    );
  }, [commentsData]);

  const handleReply = React.useCallback<
    NonNullable<DiscussionCallbacks["onReply"]>
  >(
    (commentId, content) =>
      new Promise<Comment | null>((resolve, reject) => {
        const trimmedContent = content.trim();

        if (!trimmedContent || !isAuthenticated || isReplyPending) {
          resolve(null);
          return;
        }

        startReplyTransition(async () => {
          try {
            const response = await createComment({
              target_type: "post",
              target_id: postId,
              content: trimmedContent,
              parent_comment_id: commentId,
            });

            resolve({
              id:
                response.data?.reply_id ||
                response.data?.comment_id ||
                response.data?._id ||
                createClientReplyId(),
              parentId: commentId,
              author: {
                id:
                  profileData?.id ||
                  localStorageService.getActiveUserId() ||
                  "current-user",
                name:
                  profileData?.name ||
                  localStorageService.getActiveUserUsername() ||
                  "You",
                avatar: profileData?.profile_picture,
              },
              body: trimmedContent,
              score: 0,
              createdAt: new Date().toISOString(),
            });
          } catch (error) {
            reject(error);
          }
        });
      }),
    [
      createComment,
      isAuthenticated,
      isReplyPending,
      postId,
      profileData,
      startReplyTransition,
    ],
  );

  const handleLoadMore = React.useCallback(async () => {
    await fetchNextPage();
  }, [fetchNextPage]);

  const discussionCallbacks = React.useMemo<DiscussionCallbacks>(
    () => ({
      onReply: handleReply,
    }),
    [handleReply],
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
    <div className="w-full px-4 py-4 pb-6 sm:px-6">
      <Discussion
        callbacks={discussionCallbacks}
        comments={mappedComments}
        hasNextPage={Boolean(hasNextPage)}
        isAuthenticated={isAuthenticated}
        isLoading={isCommentsPending || isFetchingNextPage}
        loader={FeedLoader}
        postContainerHeight={postContainerHeight}
        onLoadMore={handleLoadMore}
      />
    </div>
  );
}
