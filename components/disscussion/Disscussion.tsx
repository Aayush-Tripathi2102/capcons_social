"use client";

import dynamic from "next/dynamic";

import type { DiscussionProps } from "./types";

const LazyDiscussionRoot = dynamic(
  () => import("./DiscussionRoot").then((module) => module.DiscussionRoot),
  {
    loading: () => <div className="min-h-24 rounded-lg bg-muted/20" />,
  },
);

export function Discussion(props: DiscussionProps) {
  return <LazyDiscussionRoot {...props} />;
}

export { CommentNode } from "./DiscussionNode";
export { DiscussionReplyBox } from "./DiscussionReplyBox";
export {
  DiscussionBody,
  DiscussionContent,
  DiscussionExpand,
  DiscussionItem,
  DiscussionReplies,
  DiscussionTitle,
} from "./DiscussionPrimitives";
export type {
  Comment,
  CommentAuthor,
  CommentAward,
  CommentMap,
  DiscussionCallbacks,
  DiscussionContextValue,
  DiscussionFeatures,
  DiscussionProps,
  VoteType,
} from "./types";
