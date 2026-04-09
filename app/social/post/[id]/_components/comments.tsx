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
  useCreateComment,
  useDeleteComment,
  useGetCommentsInfinite,
  useGetProfile,
  useUpdateComment,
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

function createClientReplyId() {
  return `reply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function mapCommentRecordToDiscussionComment(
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
    isEdited: Boolean(comment.edited_at),
    isLiked: comment.is_liked || false,
    likeCount: comment.likes_count || 0,
    createdAt: comment.created_at || new Date().toISOString(),
    replyCount: comment.replies_count ?? comment.replies?.length ?? 0,
  };
}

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
  const { mutateAsync: createComment } = useCreateComment();
  const { mutateAsync: deleteComment } = useDeleteComment();
  const { mutateAsync: updateComment } = useUpdateComment();
  const [isCommentMutationPending, startCommentMutationTransition] =
    React.useTransition();
  const currentUserId =
    profileData?.id || localStorageService.getActiveUserId() || null;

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

        if (!trimmedContent || !isAuthenticated || isCommentMutationPending) {
          resolve(null);
          return;
        }

        startCommentMutationTransition(async () => {
          try {
            const response = await createComment({
              target_type: "post",
              target_id: postId,
              content: trimmedContent,
              parent_comment_id: commentId,
            });
            const persistedId =
              response.data?.reply_id ||
              response.data?.comment_id ||
              response.data?._id;

            resolve({
              id: persistedId || createClientReplyId(),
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
                slug:
                  profileData?.slug ||
                  localStorageService.getActiveUserUserslug() ||
                  "you",
                avatar: profileData?.profile_picture,
              },
              body: trimmedContent,
              score: 0,
              isLiked: false,
              likeCount: 0,
              createdAt: new Date().toISOString(),
              isOptimistic: !persistedId,
            });
          } catch (error) {
            reject(error);
          }
        });
      }),
    [
      createComment,
      isAuthenticated,
      isCommentMutationPending,
      postId,
      profileData,
      startCommentMutationTransition,
    ],
  );

  const handleEdit = React.useCallback<
    NonNullable<DiscussionCallbacks["onEdit"]>
  >(
    (commentId, content, comment) =>
      new Promise<void>((resolve, reject) => {
        const trimmedContent = content.trim();

        if (
          !trimmedContent ||
          !isAuthenticated ||
          isCommentMutationPending ||
          !currentUserId ||
          comment.author.id !== currentUserId
        ) {
          resolve();
          return;
        }

        if (trimmedContent === comment.body.trim()) {
          resolve();
          return;
        }

        startCommentMutationTransition(async () => {
          try {
            await updateComment({
              comment_id: commentId,
              content: trimmedContent,
            });
            resolve();
          } catch (error) {
            reject(error);
          }
        });
      }),
    [
      currentUserId,
      isAuthenticated,
      isCommentMutationPending,
      startCommentMutationTransition,
      updateComment,
    ],
  );

  const handleDelete = React.useCallback<
    NonNullable<DiscussionCallbacks["onDelete"]>
  >(
    (commentId, comment) =>
      new Promise<void>((resolve, reject) => {
        if (
          !isAuthenticated ||
          isCommentMutationPending ||
          !currentUserId ||
          comment.author.id !== currentUserId
        ) {
          resolve();
          return;
        }

        startCommentMutationTransition(async () => {
          try {
            await deleteComment({
              comment_id: commentId,
            });
            resolve();
          } catch (error) {
            reject(error);
          }
        });
      }),
    [
      currentUserId,
      deleteComment,
      isAuthenticated,
      isCommentMutationPending,
      startCommentMutationTransition,
    ],
  );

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

  // return (
  //   <>
  //     <PostLoader />
  //     <div className="w-full px-4 py-4 pb-6 sm:px-6 [&>div]:overflow-x-visible!">
  //       <DiscussionCommentsSkeleton />
  //     </div>
  //   </>
  // );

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
              className="pb-0! space-y-0!"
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
                <div className="py-2 text-center text-muted-foreground">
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
