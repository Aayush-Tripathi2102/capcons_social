import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import React from 'react'
import { useDiscussion } from './discussion-context';
import { useTransitionAction } from './useTransitionAction';
import { Comment } from './types';

export function DiscussionLoadReplies({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const {
    callbacks,
    dynamicReplies,
    features,
    loadingState,
    repliesState,
    setLoading,
    setReplies,
  } = useDiscussion();
  const loadRepliesAction = useTransitionAction();
  const busy =
    (loadingState.get(comment.id) ?? false) || loadRepliesAction.isPending;
  const hasVisibleReplies =
    repliesState.has(comment.id) ||
    (dynamicReplies.get(comment.id)?.length ?? 0) > 0 ||
    (comment.replies?.length ?? 0) > 0;
  const count = comment.replyCount ?? 0;

  if (!features.lazyLoadReplies || hasVisibleReplies || count === 0) {
    return null;
  }

  function handleLoad() {
    if (busy || !callbacks.onLoadReplies) {
      return;
    }

    setLoading(comment.id, true);

    void loadRepliesAction.run(async () => {
      try {
        const replies = await callbacks.onLoadReplies?.(comment.id, comment);

        setReplies(comment.id, replies ?? []);
      } finally {
        setLoading(comment.id, false);
      }
    });
  }

  return (
    <button
      className={cn(
        "mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline disabled:opacity-60",
        className,
      )}
      disabled={busy}
      onClick={handleLoad}
    >
      {busy && <Loader2 className="h-3 w-3 animate-spin" />}
      View {count} {count === 1 ? "reply" : "replies"}
    </button>
  );
}