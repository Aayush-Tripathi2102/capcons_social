import React, { useState } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import {
  Award,
  Share2,
  Bookmark,
  Flag,
  MoreHorizontal,
  Pencil,
  Trash2,
  ExternalLink,
  Loader2,
} from "lucide-react";
import {
  DialogHeader,
  DialogPanel,
  DialogFooter,
  Dialog,
  DialogPopup,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { useDiscussion } from "./discussion-context";
import { DiscussionAuthPrompt } from "./DiscussionAuthPrompt";
import { useTransitionAction } from "./useTransitionAction";
import { Comment } from "./types";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "../ui/menu";
import { RiReplyFill } from "react-icons/ri";

const ActionItem = ({
  asMenuItem,
  icon: Icon,
  label,
  onClick,
  className,
  iconClassName,
  children,
}: {
  asMenuItem?: boolean;
  icon: React.ElementType;
  label: React.ReactNode;
  onClick?: () => void;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}) => {
  if (asMenuItem) {
    return (
      <MenuItem onClick={onClick} className={cn("text-xs!", className)}>
        <Icon className={cn("h-3.5 w-3.5", iconClassName)} />
        {label}
        {children}
      </MenuItem>
    );
  }

  return (
    <Button
      className={cn(
        "gap-1 px-2 text-muted-foreground hover:text-foreground",
        className,
      )}
      onClick={onClick}
      size="xs"
      variant="ghost"
    >
      <Icon className={cn("h-3.5 w-3.5", iconClassName)} />
      {label}
      {children}
    </Button>
  );
};

export function DiscussionActions({
  comment,
  onReplyClick,
  onEditClick,
  onDeleteClick,
  canReply = true,
  className,
}: {
  comment: Comment;
  onReplyClick: () => void;
  onEditClick?: () => void;
  onDeleteClick?: () => void;
  canReply?: boolean;
  className?: string;
}) {
  const {
    callbacks,
    currentUserId,
    features,
    isAuthenticated,
    saveState,
    setSave,
  } =
    useDiscussion();
  const saveAction = useTransitionAction();
  const reportAction = useTransitionAction();
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDone, setReportDone] = useState(false);

  const isSaved = saveState.get(comment.id) ?? comment.isSaved ?? false;
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;
  const canEditComment = Boolean(
    onEditClick &&
      callbacks.onEdit &&
      isAuthenticated &&
      currentUserId &&
      currentUserId === comment.author.id,
  );
  const canDeleteComment = Boolean(
    onDeleteClick &&
      callbacks.onDelete &&
      isAuthenticated &&
      currentUserId &&
      currentUserId === comment.author.id,
  );

  function resetReportState(nextOpen: boolean) {
    setShowReport(nextOpen);

    if (!nextOpen) {
      setReportDone(false);
      setReportReason("");
    }
  }

  function handleSave() {
    const nextSaved = !isSaved;

    setSave(comment.id, nextSaved);

    void saveAction.run(async () => {
      try {
        await callbacks.onSave?.(comment.id, nextSaved, comment);
      } catch {
        setSave(comment.id, isSaved);
      }
    });
  }

  function handleReport() {
    if (!reportReason) {
      return;
    }

    void reportAction.run(async () => {
      await callbacks.onReport?.(comment.id, reportReason, comment);
      setReportDone(true);

      window.setTimeout(() => {
        resetReportState(false);
      }, 1500);
    });
  }
  const renderReply = (asMenuItem?: boolean) => (
    <ActionItem
      asMenuItem={asMenuItem}
      icon={RiReplyFill}
      label="Reply"
      onClick={onReplyClick}
    >
      {replyCount > 0 && (
        <span className="text-[10px] opacity-60 ml-1">{replyCount}</span>
      )}
    </ActionItem>
  );

  const renderAward = (asMenuItem?: boolean) => (
    <ActionItem
      asMenuItem={asMenuItem}
      icon={Award}
      label="Award"
      onClick={() => callbacks.onAward?.(comment.id, comment)}
      className={cn(
        "hover:text-yellow-500",
        asMenuItem ? "sm:hidden" : "hidden sm:inline-flex"
      )}
    />
  );

  const renderShare = (asMenuItem?: boolean) => (
    <ActionItem
      asMenuItem={asMenuItem}
      icon={Share2}
      label="Share"
      onClick={() => callbacks.onShare?.(comment.id, comment)}
      className={asMenuItem ? "sm:hidden" : "hidden sm:inline-flex"}
    />
  );

  const renderSave = (asMenuItem?: boolean) => (
    <ActionItem
      asMenuItem={asMenuItem}
      icon={Bookmark}
      label={saveAction.isPending ? "Saving" : isSaved ? "Saved" : "Save"}
      onClick={handleSave}
      className={cn(
        isSaved ? "text-yellow-500" : "",
        asMenuItem ? "sm:hidden" : "hidden sm:inline-flex"
      )}
      iconClassName={isSaved ? "fill-current" : ""}
    />
  );

  return (
    <div className={cn("relative", className)}>
      <div className="flex flex-wrap items-center gap-0.5">
        {features.showReplies && canReply && renderReply()}

        {features.showAwards &&
          callbacks.onAward &&
          isAuthenticated &&
          renderAward()}

        {features.showShare && renderShare()}

        {isAuthenticated && features.showSave && renderSave()}

        {isAuthenticated && features.showMoreOptions && (
          <Menu>
            <MenuTrigger
              aria-label="More options"
              render={<Button size="icon-xs" variant="ghost" />}
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </MenuTrigger>

            <MenuPopup align="start" className="w-40">
              {features.showAwards &&
                callbacks.onAward &&
                isAuthenticated &&
                renderAward(true)}
              {features.showShare && renderShare(true)}
              {isAuthenticated &&
                features.showSave &&
                renderSave(true)}
              {canEditComment && (
                <MenuItem
                  onClick={onEditClick}
                  className="text-xs! cursor-pointer"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </MenuItem>
              )}

              {isAuthenticated && features.showReport && (
                <MenuItem
                  className={cn(
                    showReport
                      ? "text-red-500"
                      : "text-muted-foreground hover:text-red-500 text-xs! cursor-pointer",
                  )}
                  onClick={() => resetReportState(true)}
                >
                  <Flag className="h-3.5 w-3.5" />
                  Report
                </MenuItem>
              )}

              {canDeleteComment && (
                <MenuItem
                  onClick={onDeleteClick}
                  variant="destructive"
                  className="text-xs! cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </MenuItem>
              )}

              {features.showViewThread &&
                <MenuItem
                  onClick={() => callbacks.onViewThread?.(comment.id, comment)}
                  className="text-xs!"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View thread
              </MenuItem>}
            </MenuPopup>
          </Menu>
        )}

        {!isAuthenticated && <DiscussionAuthPrompt compact className="ml-1" />}
      </div>

      {isAuthenticated && features.showReport && (
        <Dialog onOpenChange={resetReportState} open={showReport}>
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
                      className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-sm hover:bg-muted/60"
                      key={reason}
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
                  disabled={!reportReason || reportAction.isPending}
                  onClick={handleReport}
                  size="sm"
                  variant="destructive"
                >
                  {reportAction.isPending && (
                    <Loader2 className="animate-spin" />
                  )}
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
