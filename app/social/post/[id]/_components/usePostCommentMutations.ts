import * as React from "react";
import {
  TProfileUI,
  useCreateComment,
  useDeleteComment,
  useUpdateComment,
} from "@/hooks/api";
import type { DiscussionCallbacks, Comment } from "@/components/disscussion";
import { createClientReplyId } from "@/components/disscussion/discussion-utils";

export function usePostCommentMutations({
  postId,
  isAuthenticated,
  currentUserId,
  profileData,
}: {
  postId: string;
  isAuthenticated: boolean;
  currentUserId: string | null;
  profileData: TProfileUI;
}) {
  const { mutateAsync: createComment } = useCreateComment();
  const { mutateAsync: deleteComment } = useDeleteComment();
  const { mutateAsync: updateComment } = useUpdateComment();
  const [isCommentMutationPending, startCommentMutationTransition] =
    React.useTransition();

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
                id: profileData?.id || currentUserId || "current-user",
                name: profileData?.name || "You",
                slug: profileData?.slug || "you",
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
      currentUserId,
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
    [currentUserId, isAuthenticated, isCommentMutationPending, updateComment],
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
    [currentUserId, deleteComment, isAuthenticated, isCommentMutationPending],
  );

  return {
    handleReply,
    handleEdit,
    handleDelete,
    isCommentMutationPending,
  };
}
