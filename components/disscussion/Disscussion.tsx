"use client";

import { formatDistanceToNowStrict } from "date-fns";
import dynamic from "next/dynamic";
import Image from "next/image";
import React, {
  useState,
  useCallback,
  useMemo,
  createContext,
  useContext,
} from "react";
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Share2,
  Bookmark,
  Flag,
  MoreHorizontal,
  Award,
  Shield,
  Crown,
  Loader2,
  Minus,
  ExternalLink,
  Pencil,
  Trash2,
  Pin,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

const LazyDiscussionReplyBox = dynamic(
  () => import("./DiscussionReplyBox").then((mod) => mod.DiscussionReplyBox),
  {
    ssr: false,
    loading: () => (
      <div className="mt-2 h-28 rounded-lg border border-border/60 bg-muted/30" />
    ),
  },
);

// ─── Types ────────────────────────────────────────────────────────────────────

export type VoteType = "up" | "down" | null;

export interface CommentAuthor {
  id: string;
  name: string;
  avatar?: string;
  flair?: string;
  isOP?: boolean;
  isMod?: boolean;
  isPremium?: boolean;
}

export interface CommentAward {
  id: string;
  name: string;
  icon?: string;
  count?: number;
}

export interface Comment {
  id: string;
  parentId?: string | null;
  author: CommentAuthor;
  body: string;
  score: number;
  userVote?: VoteType;
  createdAt: string | Date;
  awards?: CommentAward[];
  replies?: Comment[];
  replyCount?: number;
  isSaved?: boolean;
  isEdited?: boolean;
  isPinned?: boolean;
  isDeleted?: boolean;
  isRemoved?: boolean;
}

/** Flat map for O(1) comment lookups */
export type CommentMap = Map<string, Comment>;

export interface DiscussionCallbacks {
  onVote?: (
    commentId: string,
    vote: VoteType,
    comment: Comment,
  ) => Promise<void> | void;
  onReply?: (
    commentId: string,
    content: string,
    comment: Comment,
  ) => Promise<Comment | null> | Comment | null | void;
  onReport?: (
    commentId: string,
    reason: string,
    comment: Comment,
  ) => Promise<void> | void;
  onShare?: (commentId: string, comment: Comment) => void;
  onSave?: (
    commentId: string,
    saved: boolean,
    comment: Comment,
  ) => Promise<void> | void;
  onLoadReplies?: (commentId: string, comment: Comment) => Promise<Comment[]>;
  onProfileClick?: (authorId: string, author: CommentAuthor) => void;
  onAward?: (commentId: string, comment: Comment) => void;
  onEdit?: (
    commentId: string,
    content: string,
    comment: Comment,
  ) => Promise<void> | void;
  onDelete?: (commentId: string, comment: Comment) => Promise<void> | void;
  onCollapse?: (commentId: string, collapsed: boolean) => void;
  onViewThread?: (commentId: string, comment: Comment) => void;
}

export interface DiscussionFeatures {
  /** Show upvote/downvote controls. Default: true */
  showVotes?: boolean;
  /** Show reply button and reply box. Default: true */
  showReplies?: boolean;
  /** Show share button. Default: true */
  showShare?: boolean;
  /** Show save/bookmark button. Default: true */
  showSave?: boolean;
  /** Show report button + dialog. Default: true */
  showReport?: boolean;
  /** Show awards row. Default: true */
  showAwards?: boolean;
  /** Show author flair badge. Default: true */
  showFlair?: boolean;
  /** Show relative timestamp next to author. Default: true */
  showTimestamp?: boolean;
  /** Show avatar column. Default: true */
  showAvatar?: boolean;
  /** Show numeric score between vote arrows. Default: true */
  showScore?: boolean;
  /** Show ··· more-options menu (edit, delete, etc.). Default: true */
  showMoreOptions?: boolean;
  /** Show clickable collapse line on left of thread. Default: true */
  showCollapseButton?: boolean;
  /** Allow collapsing entire comment thread. Default: true */
  collapsible?: boolean;
  /** Fetch replies on demand via onLoadReplies callback. Default: false */
  lazyLoadReplies?: boolean;
  /** Depth at which to stop rendering and show "Continue thread →". Default: 8 */
  maxDepth?: number;
  /** Depth at which the accordion "View replies" is replaced by inline rendering. Default: 1 */
  inlineRepliesFromDepth?: number;
  /** Custom date formatter */
  dateFormat?: (date: string | Date) => string;
  /** Custom score formatter */
  scoreFormat?: (score: number) => string;
  /** Custom body renderer (supports markdown, mentions, etc.) */
  renderBody?: (body: string, comment: Comment) => React.ReactNode;
  /** Custom avatar renderer; return null to fall back to default */
  renderAvatar?: (author: CommentAuthor) => React.ReactNode;
  /** List of reasons shown in the report dialog */
  reportReasons?: string[];
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface DiscussionContextValue {
  callbacks: DiscussionCallbacks;
  features: Required<DiscussionFeatures>;
  commentMap: CommentMap;
  voteState: Map<string, VoteType>;
  saveState: Map<string, boolean>;
  collapseState: Map<string, boolean>;
  loadingState: Map<string, boolean>;
  repliesState: Map<string, Comment[]>;
  setVote: (id: string, vote: VoteType) => void;
  setSave: (id: string, saved: boolean) => void;
  setCollapse: (id: string, collapsed: boolean) => void;
  setLoading: (id: string, loading: boolean) => void;
  setReplies: (id: string, replies: Comment[]) => void;
  addReply: (parentId: string, reply: Comment) => void;
}

const DiscussionContext = createContext<DiscussionContextValue | null>(null);

function useDiscussion(): DiscussionContextValue {
  const ctx = useContext(DiscussionContext);
  if (!ctx) throw new Error("useDiscussion must be used within <Discussion>");
  return ctx;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/**
 * Flatten a comment tree into a Map for O(1) id-based access.
 * Traversal is O(n); individual lookups are O(1).
 */
export function buildCommentMap(comments: Comment[]): CommentMap {
  const map: CommentMap = new Map();
  function traverse(list: Comment[]) {
    for (const c of list) {
      map.set(c.id, c);
      if (c.replies?.length) traverse(c.replies);
    }
  }
  traverse(comments);
  return map;
}

const DEFAULT_REPORT_REASONS = [
  "Spam",
  "Harassment or bullying",
  "Hate speech",
  "Misinformation",
  "Violence or threatening content",
  "Sexual content",
  "Other",
];

const DEPTH_COLORS: string[] = [
  "hsl(210, 80%, 58%)",
  "hsl(142, 60%, 45%)",
  "hsl(25, 90%, 55%)",
  "hsl(280, 60%, 60%)",
  "hsl(340, 75%, 58%)",
  "hsl(48, 90%, 50%)",
  "hsl(190, 75%, 48%)",
  "hsl(160, 65%, 42%)",
];

function getDepthColor(depth: number): string {
  return DEPTH_COLORS[depth % DEPTH_COLORS.length] ?? DEPTH_COLORS[0]!;
}

function defaultDateFormat(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNowStrict(d, { addSuffix: true });
}

function defaultScoreFormat(score: number): string {
  const abs = Math.abs(score);
  if (abs >= 1_000_000) return `${(score / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${(score / 1_000).toFixed(1)}k`;
  return String(score);
}

const DEFAULT_FEATURES: Required<DiscussionFeatures> = {
  showVotes: true,
  showReplies: true,
  showShare: true,
  showSave: true,
  showReport: true,
  showAwards: true,
  showFlair: true,
  showTimestamp: true,
  showAvatar: true,
  showScore: true,
  showMoreOptions: true,
  showCollapseButton: true,
  collapsible: true,
  lazyLoadReplies: false,
  maxDepth: 8,
  inlineRepliesFromDepth: 1,
  dateFormat: defaultDateFormat,
  scoreFormat: defaultScoreFormat,
  renderBody: (body) => body,
  renderAvatar: () => null,
  reportReasons: DEFAULT_REPORT_REASONS,
};

// ─── Avatar ───────────────────────────────────────────────────────────────────

export function DiscussionAvatar({
  author,
  size = "md",
  className,
}: {
  author: CommentAuthor;
  size?: "sm" | "md";
  className?: string;
}) {
  const { features, callbacks } = useDiscussion();
  console.log(author);

  if (!features.showAvatar) return null;

  const custom = features.renderAvatar(author);

  const sizeClass = size === "sm" ? "h-6 w-6 text-[10px]" : "h-8 w-8 text-sm";

  function handleClick() {
    callbacks.onProfileClick?.(author.id, author);
  }

  if (custom) {
    return (
      <button
        onClick={handleClick}
        className={cn("cursor-pointer flex-shrink-0", className)}
      >
        {custom}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={cn("cursor-pointer flex-shrink-0", className)}
      aria-label={`View ${author.name}'s profile`}
    >
      <Avatar
        className={cn(
          "font-semibold ring-offset-1 ring-offset-background transition-all hover:ring-2 hover:ring-ring",
          sizeClass,
        )}
      >
        <AvatarImage src={author.avatar} alt={author.name} />
        <AvatarFallback>{author.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>
    </button>
  );
}

// ─── Vote Controls ────────────────────────────────────────────────────────────

export function DiscussionVote({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { features, callbacks, voteState, setVote } = useDiscussion();

  const currentVote = voteState.get(comment.id) ?? comment.userVote ?? null;
  const [optimisticScore, setOptimisticScore] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  if (!features.showVotes) return null;

  const score = optimisticScore ?? comment.score;
  const formatted = features.showScore ? features.scoreFormat(score) : null;

  async function handleVote(type: VoteType) {
    if (busy) return;
    const next: VoteType = currentVote === type ? null : type;
    const prevScore = optimisticScore ?? comment.score;
    const delta =
      (next === "up" ? 1 : next === "down" ? -1 : 0) -
      (currentVote === "up" ? 1 : currentVote === "down" ? -1 : 0);
    setOptimisticScore(prevScore + delta);
    setVote(comment.id, next);
    setBusy(true);
    try {
      await callbacks.onVote?.(comment.id, next, comment);
    } catch {
      setVote(comment.id, currentVote);
      setOptimisticScore(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <button
        onClick={() => handleVote("up")}
        disabled={busy}
        aria-label="Upvote"
        className={cn(
          "p-1 rounded hover:bg-muted transition-colors disabled:opacity-50",
          currentVote === "up"
            ? "text-orange-500"
            : "text-muted-foreground hover:text-orange-400",
        )}
      >
        <ArrowUp className="h-4 w-4" />
      </button>
      {formatted !== null && (
        <span
          className={cn(
            "text-xs font-bold min-w-[1.5rem] text-center tabular-nums",
            currentVote === "up" && "text-orange-500",
            currentVote === "down" && "text-blue-500",
            currentVote === null && "text-muted-foreground",
          )}
        >
          {formatted}
        </span>
      )}
      <button
        onClick={() => handleVote("down")}
        disabled={busy}
        aria-label="Downvote"
        className={cn(
          "p-1 rounded hover:bg-muted transition-colors disabled:opacity-50",
          currentVote === "down"
            ? "text-blue-500"
            : "text-muted-foreground hover:text-blue-400",
        )}
      >
        <ArrowDown className="h-4 w-4" />
      </button>
    </div>
  );
}

// ─── Author Bar ───────────────────────────────────────────────────────────────

export function DiscussionAuthorBar({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { features, callbacks } = useDiscussion();
  const { author } = comment;

  return (
    <div
      className={cn(
        "flex items-center flex-wrap gap-x-1.5 gap-y-0.5 min-w-0",
        className,
      )}
    >
      <button
        onClick={() => callbacks.onProfileClick?.(author.id, author)}
        className={cn(
          "text-sm font-semibold leading-none hover:underline truncate max-w-[160px]",
          author.isMod && "text-green-600 dark:text-green-400",
          author.isOP && !author.isMod && "text-blue-600 dark:text-blue-400",
          !author.isMod && !author.isOP && "text-foreground",
        )}
      >
        {author.name}
      </button>

      {author.isOP && (
        <span className="text-[10px] font-bold px-1 py-0.5 rounded bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 leading-none">
          OP
        </span>
      )}
      {author.isMod && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 leading-none">
          <Shield className="h-2.5 w-2.5" />
          MOD
        </span>
      )}
      {author.isPremium && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1 py-0.5 rounded bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 leading-none">
          <Crown className="h-2.5 w-2.5" />
          Premium
        </span>
      )}
      {features.showFlair && author.flair && (
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground leading-none truncate max-w-[120px]">
          {author.flair}
        </span>
      )}
      {features.showTimestamp && (
        <span className="text-[11px] text-muted-foreground leading-none select-none">
          {features.dateFormat(comment.createdAt)}
          {comment.isEdited && (
            <span className="ml-1 italic opacity-70">(edited)</span>
          )}
        </span>
      )}
      {comment.isPinned && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1 py-0.5 rounded bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 leading-none">
          <Pin className="h-2.5 w-2.5" />
          Pinned
        </span>
      )}
    </div>
  );
}

// ─── Awards Row ───────────────────────────────────────────────────────────────

export function DiscussionAwards({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const { features } = useDiscussion();
  if (!features.showAwards || !comment.awards?.length) return null;

  return (
    <div className={cn("flex items-center gap-1 flex-wrap", className)}>
      {comment.awards.map((award) => (
        <span
          key={award.id}
          title={award.name}
          className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground"
        >
          {award.icon ? (
            <Image
              src={award.icon}
              alt={award.name}
              className="h-3.5 w-3.5"
              height={14}
              unoptimized
              width={14}
            />
          ) : (
            <Award className="h-3 w-3 text-yellow-500" />
          )}
          {(award.count ?? 1) > 1 && (
            <span className="font-medium">{award.count}</span>
          )}
        </span>
      ))}
    </div>
  );
}

// ─── Actions Bar ──────────────────────────────────────────────────────────────

export function DiscussionActions({
  comment,
  onReplyClick,
  className,
}: {
  comment: Comment;
  onReplyClick: () => void;
  className?: string;
}) {
  const { features, callbacks, saveState, setSave } = useDiscussion();
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  const isSaved = saveState.get(comment.id) ?? comment.isSaved ?? false;
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;

  function resetReportState(nextOpen: boolean) {
    setShowReport(nextOpen);

    if (!nextOpen) {
      setReportDone(false);
      setReportLoading(false);
      setReportReason("");
    }
  }

  async function handleSave() {
    const next = !isSaved;
    setSave(comment.id, next);
    try {
      await callbacks.onSave?.(comment.id, next, comment);
    } catch {
      setSave(comment.id, isSaved);
    }
  }

  async function handleReport() {
    if (!reportReason) return;
    setReportLoading(true);
    try {
      await callbacks.onReport?.(comment.id, reportReason, comment);
      setReportDone(true);
      setTimeout(() => {
        resetReportState(false);
      }, 1500);
    } finally {
      setReportLoading(false);
    }
  }

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-0.5 flex-wrap">
        {features.showReplies && (
          <Button
            onClick={onReplyClick}
            size="xs"
            variant="ghost"
            className="gap-1 px-2 text-muted-foreground hover:text-foreground"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Reply
            {replyCount > 0 && (
              <span className="text-[10px] opacity-60">{replyCount}</span>
            )}
          </Button>
        )}

        {features.showAwards && callbacks.onAward && (
          <Button
            onClick={() => callbacks.onAward?.(comment.id, comment)}
            size="xs"
            variant="ghost"
            className="gap-1 px-2 text-muted-foreground hover:text-yellow-500"
          >
            <Award className="h-3.5 w-3.5" />
            Award
          </Button>
        )}

        {features.showShare && (
          <Button
            onClick={() => callbacks.onShare?.(comment.id, comment)}
            size="xs"
            variant="ghost"
            className="gap-1 px-2 text-muted-foreground hover:text-foreground"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
        )}

        {features.showSave && (
          <Button
            onClick={handleSave}
            size="xs"
            variant="ghost"
            className={cn(
              "gap-1 px-2",
              isSaved
                ? "text-yellow-500"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Bookmark
              className={cn("h-3.5 w-3.5", isSaved && "fill-current")}
            />
            {isSaved ? "Saved" : "Save"}
          </Button>
        )}

        {features.showReport && (
          <Button
            onClick={() => resetReportState(true)}
            size="xs"
            variant="ghost"
            className={cn(
              "gap-1 px-2",
              showReport
                ? "text-red-500"
                : "text-muted-foreground hover:text-red-500",
            )}
          >
            <Flag className="h-3.5 w-3.5" />
            Report
          </Button>
        )}

        {features.showMoreOptions && (
          <Menu>
            <MenuTrigger
              aria-label="More options"
              render={<Button size="icon-xs" variant="ghost" />}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </MenuTrigger>
            <MenuPopup align="start" className="w-40">
              {callbacks.onEdit && (
                <MenuItem
                  onClick={() =>
                    callbacks.onEdit?.(comment.id, comment.body, comment)
                  }
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </MenuItem>
              )}

              {callbacks.onDelete && (
                <MenuItem
                  onClick={() => callbacks.onDelete?.(comment.id, comment)}
                  variant="destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </MenuItem>
              )}

              <MenuItem
                onClick={() => callbacks.onViewThread?.(comment.id, comment)}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View thread
              </MenuItem>
            </MenuPopup>
          </Menu>
        )}
      </div>

      {features.showReport && (
        <Dialog open={showReport} onOpenChange={resetReportState}>
          <DialogPopup className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Report this comment</DialogTitle>
              <DialogDescription>
                Help us understand what is wrong with this comment.
              </DialogDescription>
            </DialogHeader>

            <DialogPanel className="space-y-3">
              {reportDone ? (
                <p className="font-medium text-green-600 dark:text-green-400">
                  Thanks for reporting this comment.
                </p>
              ) : (
                <div className="space-y-1">
                  {features.reportReasons.map((reason) => (
                    <label
                      key={reason}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-muted/60"
                    >
                      <input
                        checked={reportReason === reason}
                        className="accent-primary"
                        name={`report-${comment.id}`}
                        onChange={() => setReportReason(reason)}
                        type="radio"
                        value={reason}
                      />
                      {reason}
                    </label>
                  ))}
                </div>
              )}
            </DialogPanel>

            <DialogFooter variant="bare">
              <Button
                onClick={() => resetReportState(false)}
                size="sm"
                variant="ghost"
              >
                Cancel
              </Button>

              {!reportDone && (
                <Button
                  disabled={!reportReason || reportLoading}
                  onClick={() => void handleReport()}
                  size="sm"
                  variant="destructive"
                >
                  {reportLoading && <Loader2 className="animate-spin" />}
                  Submit
                </Button>
              )}
            </DialogFooter>
          </DialogPopup>
        </Dialog>
      )}
    </div>
  );
}

// ─── Lazy Load Replies Trigger ────────────────────────────────────────────────

export function DiscussionLoadReplies({
  comment,
  className,
}: {
  comment: Comment;
  className?: string;
}) {
  const {
    features,
    callbacks,
    loadingState,
    repliesState,
    setLoading,
    setReplies,
  } = useDiscussion();

  const busy = loadingState.get(comment.id) ?? false;
  const alreadyLoaded = repliesState.has(comment.id);

  if (!features.lazyLoadReplies || alreadyLoaded) return null;
  const count = comment.replyCount ?? 0;
  if (count === 0) return null;

  async function handleLoad() {
    if (busy || !callbacks.onLoadReplies) return;
    setLoading(comment.id, true);
    try {
      const replies = await callbacks.onLoadReplies(comment.id, comment);
      setReplies(comment.id, replies);
    } finally {
      setLoading(comment.id, false);
    }
  }

  return (
    <button
      onClick={handleLoad}
      disabled={busy}
      className={cn(
        "mt-1 inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-medium disabled:opacity-60",
        className,
      )}
    >
      {busy && <Loader2 className="h-3 w-3 animate-spin" />}
      View {count} {count === 1 ? "reply" : "replies"}
    </button>
  );
}

// ─── Comment Node (Recursive) ─────────────────────────────────────────────────

export function CommentNode({
  comment,
  depth = 0,
}: {
  comment: Comment;
  depth?: number;
}) {
  const {
    addReply,
    features,
    callbacks,
    collapseState,
    setCollapse,
    repliesState,
  } = useDiscussion();

  const [showReplyBox, setShowReplyBox] = useState(false);
  const [accordionValue, setAccordionValue] = useState<string>("");

  const isCollapsed = collapseState.get(comment.id) ?? false;
  const color = getDepthColor(depth);

  // Merge lazily-loaded replies with static ones
  const lazyReplies = repliesState.get(comment.id);
  const replies: Comment[] = lazyReplies ?? comment.replies ?? [];
  const hasReplies =
    replies.length > 0 ||
    (features.lazyLoadReplies && (comment.replyCount ?? 0) > 0);

  // Max depth — show continue thread CTA
  if (depth >= features.maxDepth) {
    return (
      <button
        onClick={() => callbacks.onViewThread?.(comment.id, comment)}
        className="mt-1 inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium"
      >
        <ExternalLink className="h-3 w-3" />
        Continue this thread →
      </button>
    );
  }

  function toggleCollapse() {
    const next = !isCollapsed;
    setCollapse(comment.id, next);
    callbacks.onCollapse?.(comment.id, next);
  }

  // ── Deleted / Removed ──
  if (comment.isDeleted) {
    return (
      <div className={cn("py-1", depth > 0 && "mt-2")}>
        <p className="text-xs text-muted-foreground italic">[deleted]</p>
        {replies.length > 0 && (
          <div className="mt-1 pl-5 border-l border-border/40">
            {replies.map((r) => (
              <CommentNode key={r.id} comment={r} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (comment.isRemoved) {
    return (
      <div className={cn("py-1", depth > 0 && "mt-2")}>
        <p className="text-xs text-muted-foreground italic">
          [removed by moderator]
        </p>
      </div>
    );
  }

  // ── Collapsed state ──
  if (isCollapsed && features.collapsible) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={toggleCollapse}
        onKeyDown={(e) => e.key === "Enter" && toggleCollapse()}
        className={cn(
          "flex items-center gap-2 py-1 px-1 cursor-pointer rounded hover:bg-muted/50 select-none",
          depth > 0 && "mt-2",
        )}
      >
        <div
          className="w-0.5 self-stretch rounded-full min-h-[1rem] opacity-60"
          style={{ backgroundColor: color }}
        />
        {features.showAvatar && (
          <div
            className="h-5 w-5 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-semibold bg-muted-foreground/20 text-foreground"
            aria-hidden
          >
            {comment.author.name.charAt(0).toUpperCase()}
          </div>
        )}
        <span className="text-xs text-muted-foreground truncate">
          <span className="font-semibold text-foreground">
            {comment.author.name}
          </span>
          {" · "}
          {features.scoreFormat(comment.score)} points
          {replies.length > 0 &&
            ` · ${replies.length} ${replies.length === 1 ? "reply" : "replies"} hidden`}
        </span>
        <Minus className="h-3 w-3 text-muted-foreground ml-auto flex-shrink-0" />
      </div>
    );
  }

  // ── Inline vs Accordion replies ──
  const useAccordion = depth < features.inlineRepliesFromDepth;
  const replyAccordionValue = `replies-${comment.id}`;
  const isRepliesOpen = accordionValue === replyAccordionValue;

  return (
    <div className={cn("group/node flex gap-2", depth > 0 && "mt-2")}>
      {/* Left column: avatar + collapse line */}
      <div className="flex flex-col items-center gap-1 flex-shrink-0">
        <DiscussionAvatar author={comment.author} />
        {features.collapsible && (
          <button
            onClick={toggleCollapse}
            className="w-0.5 flex-1 min-h-[1.5rem] rounded-full transition-opacity hover:opacity-40 active:opacity-20 cursor-pointer"
            style={{ backgroundColor: color }}
            aria-label="Collapse thread"
            title="Collapse thread"
          />
        )}
      </div>

      {/* Right column: everything else */}
      <div className="flex-1 min-w-0 pb-1">
        {/* Author + awards */}
        <div className="flex items-center gap-2 flex-wrap">
          <DiscussionAuthorBar comment={comment} />
          <DiscussionAwards comment={comment} />
        </div>

        {/* Body */}
        <div className="mt-1 text-sm leading-relaxed text-foreground break-words">
          {features.renderBody(comment.body, comment)}
        </div>

        {/* Vote + Action row */}
        <div className="mt-2 flex items-center gap-1 flex-wrap">
          <DiscussionVote comment={comment} />
          <DiscussionActions
            comment={comment}
            onReplyClick={() => setShowReplyBox((p) => !p)}
          />
        </div>

        {/* Reply box */}
        {showReplyBox && (
          <LazyDiscussionReplyBox
            authorName={comment.author.name}
            onClose={() => setShowReplyBox(false)}
            onSubmit={async (content) => {
              const result = await callbacks.onReply?.(
                comment.id,
                content,
                comment,
              );

              if (result) {
                addReply(comment.id, result);
              }

              setShowReplyBox(false);
            }}
          />
        )}

        {/* Lazy load trigger */}
        <DiscussionLoadReplies comment={comment} />

        {/* Replies */}
        {hasReplies && replies.length > 0 && (
          <>
            {useAccordion ? (
              <Accordion
                className="mt-1"
                onValueChange={(value) =>
                  setAccordionValue(String(value[0] ?? ""))
                }
                value={accordionValue ? [accordionValue] : []}
              >
                <AccordionItem
                  className="border-none"
                  value={replyAccordionValue}
                >
                  <AccordionTrigger className="py-0.5 text-xs font-medium text-primary hover:underline">
                    {isRepliesOpen ? (
                      <span>
                        Hide {replies.length}{" "}
                        {replies.length === 1 ? "reply" : "replies"}
                      </span>
                    ) : (
                      <span>
                        View {replies.length}{" "}
                        {replies.length === 1 ? "reply" : "replies"}
                      </span>
                    )}
                  </AccordionTrigger>
                  <AccordionContent className="pb-0">
                    <div>
                      {replies.map((r) => (
                        <CommentNode key={r.id} comment={r} depth={depth + 1} />
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : (
              <div className="mt-1">
                {replies.map((r) => (
                  <CommentNode key={r.id} comment={r} depth={depth + 1} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Discussion Root ───────────────────────────────────────────────────────────

export interface DiscussionProps {
  comments: Comment[];
  callbacks?: DiscussionCallbacks;
  features?: DiscussionFeatures;
  className?: string;
}

export function Discussion({
  comments: initialComments,
  callbacks = {},
  features = {},
  className,
}: DiscussionProps) {
  const mergedFeatures = useMemo<Required<DiscussionFeatures>>(
    () => ({ ...DEFAULT_FEATURES, ...features }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(features)],
  );

  // ── O(1) state maps (all keyed by comment.id) ──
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

  /** Flat map of all comments for O(1) id → Comment lookup */
  const commentMap = useMemo(
    () => buildCommentMap(initialComments),
    [initialComments],
  );

  const setVote = useCallback((id: string, vote: VoteType) => {
    setVoteStateMap((prev) => new Map(prev).set(id, vote));
  }, []);

  const setSave = useCallback((id: string, saved: boolean) => {
    setSaveStateMap((prev) => new Map(prev).set(id, saved));
  }, []);

  const setCollapse = useCallback((id: string, collapsed: boolean) => {
    setCollapseStateMap((prev) => new Map(prev).set(id, collapsed));
  }, []);

  const setLoading = useCallback((id: string, loading: boolean) => {
    setLoadingStateMap((prev) => new Map(prev).set(id, loading));
  }, []);

  const setReplies = useCallback((id: string, replies: Comment[]) => {
    setRepliesStateMap((prev) => new Map(prev).set(id, replies));
  }, []);

  const addReply = useCallback((parentId: string, reply: Comment) => {
    setDynamicReplies((prev) => {
      const existing = prev.get(parentId) ?? [];
      return new Map(prev).set(parentId, [...existing, reply]);
    });
  }, []);

  // Merge dynamically added replies into the tree — O(n) rebuild only on change
  const mergedComments = useMemo<Comment[]>(() => {
    if (dynamicReplies.size === 0) return initialComments;
    function merge(list: Comment[]): Comment[] {
      return list.map((c) => {
        const added = dynamicReplies.get(c.id) ?? [];
        const children = [...(c.replies ?? []), ...added];
        return {
          ...c,
          replies: children.length ? merge(children) : undefined,
        };
      });
    }
    return merge(initialComments);
  }, [initialComments, dynamicReplies]);

  return (
    <DiscussionContext.Provider
      value={{
        callbacks,
        features: mergedFeatures,
        commentMap,
        voteState,
        saveState,
        collapseState,
        loadingState,
        repliesState,
        setVote,
        setSave,
        setCollapse,
        setLoading,
        setReplies,
        addReply,
      }}
    >
      <div className={cn("space-y-1", className)}>
        {mergedComments.map((c) => (
          <CommentNode key={c.id} comment={c} depth={0} />
        ))}
      </div>
    </DiscussionContext.Provider>
  );
}

// ─── Backward-compatible named exports (original API preserved) ───────────────

export { DiscussionReplyBox } from "./DiscussionReplyBox";

export function DiscussionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItem>) {
  return (
    <AccordionItem
      className={cn(
        "relative pl-4 mt-2 before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border/60 before:to-border/40",
        className,
      )}
      {...props}
    />
  );
}

export function DiscussionContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionExpand({
  children = "Show Replies",
  className,
  ...props
}: React.ComponentProps<typeof AccordionTrigger>) {
  return (
    <AccordionTrigger
      className={cn(
        "py-0.5 text-left text-xs font-medium text-muted-foreground hover:underline",
        className,
      )}
      {...props}
    >
      {children}
    </AccordionTrigger>
  );
}

export function DiscussionTitle({
  children,
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("font-semibold text-sm", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionBody({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("text-sm leading-relaxed", className)} {...props}>
      {children}
    </div>
  );
}

export function DiscussionReplies({
  children,
  className,
  ...props
}: React.ComponentProps<typeof AccordionContent>) {
  return (
    <AccordionContent className={cn("pl-10 text-sm", className)} {...props}>
      {children}
    </AccordionContent>
  );
}
