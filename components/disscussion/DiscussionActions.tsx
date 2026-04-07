import React, { useState } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { MessageSquare, Award, Share2, Bookmark, Flag, MoreHorizontal, Pencil, Trash2, ExternalLink, Loader2 } from "lucide-react";
import { DialogHeader, DialogPanel, DialogFooter, Dialog, DialogPopup, DialogTitle, DialogDescription } from "../ui/dialog";
import { useDiscussion } from "./discussion-context";
import { DiscussionAuthPrompt } from "./DiscussionAuthPrompt";
import { useTransitionAction } from "./useTransitionAction";
import { Comment } from "./types";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "../ui/menu";

export function DiscussionActions({
  comment,
  onReplyClick,
  canReply = true,
  className,
}: {
  comment: Comment;
  onReplyClick: () => void;
  canReply?: boolean;
  className?: string;
}) {
  const { callbacks, features, isAuthenticated, saveState, setSave } =
    useDiscussion();
  const saveAction = useTransitionAction();
  const reportAction = useTransitionAction();
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDone, setReportDone] = useState(false);

  const isSaved = saveState.get(comment.id) ?? comment.isSaved ?? false;
  const replyCount = comment.replyCount ?? comment.replies?.length ?? 0;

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

  return (
    <div className={cn("relative", className)}>
      <div className="flex flex-wrap items-center gap-0.5">
        {features.showReplies && canReply && (
          <Button
            className="gap-1 px-2 text-muted-foreground hover:text-foreground"
            onClick={onReplyClick}
            size="xs"
            variant="ghost"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Reply
            {replyCount > 0 && (
              <span className="text-[10px] opacity-60">{replyCount}</span>
            )}
          </Button>
        )}

        {features.showAwards && callbacks.onAward && isAuthenticated && (
          <Button
            className="gap-1 px-2 text-muted-foreground hover:text-yellow-500"
            onClick={() => callbacks.onAward?.(comment.id, comment)}
            size="xs"
            variant="ghost"
          >
            <Award className="h-3.5 w-3.5" />
            Award
          </Button>
        )}

        {features.showShare && (
          <Button
            className="gap-1 px-2 text-muted-foreground hover:text-foreground"
            onClick={() => callbacks.onShare?.(comment.id, comment)}
            size="xs"
            variant="ghost"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </Button>
        )}

        {isAuthenticated && features.showSave && (
          <Button
            className={cn(
              "gap-1 px-2",
              isSaved
                ? "text-yellow-500"
                : "text-muted-foreground hover:text-foreground",
            )}
            onClick={handleSave}
            size="xs"
            variant="ghost"
          >
            <Bookmark
              className={cn("h-3.5 w-3.5", isSaved && "fill-current")}
            />
            {saveAction.isPending ? "Saving" : isSaved ? "Saved" : "Save"}
          </Button>
        )}

        {isAuthenticated && features.showReport && (
          <Button
            className={cn(
              "gap-1 px-2",
              showReport
                ? "text-red-500"
                : "text-muted-foreground hover:text-red-500",
            )}
            onClick={() => resetReportState(true)}
            size="xs"
            variant="ghost"
          >
            <Flag className="h-3.5 w-3.5" />
            Report
          </Button>
        )}

        {isAuthenticated && features.showMoreOptions && (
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
