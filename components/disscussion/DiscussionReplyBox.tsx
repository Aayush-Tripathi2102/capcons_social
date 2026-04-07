"use client";

import { CornerDownLeft, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";

import { useAppHotkeys } from "@/hooks/useAppHotkeys";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export interface DiscussionReplyBoxProps {
  authorName: string;
  className?: string;
  onClose: () => void;
  onSubmit: (content: string) => Promise<void> | void;
}

export function DiscussionReplyBox({
  authorName,
  className,
  onClose,
  onSubmit,
}: DiscussionReplyBoxProps) {
  const [busy, setBusy] = useState(false);
  const [value, setValue] = useState("");

  const canSubmit = value.trim().length > 0 && !busy;

  const shortcuts = useAppHotkeys(
    [
      {
        id: "submit-reply",
        hotkey: "Mod+Enter",
        description: "Submit reply",
        allowInInput: true,
        callback: (event) => {
          event.preventDefault();

          void handleSubmit();
        },
        options: {
          enabled: canSubmit,
          preventDefault: true,
        },
      },
      {
        id: "close-reply",
        hotkey: "Escape",
        description: "Close reply",
        allowInInput: true,
        callback: (event) => {
          event.preventDefault();
          onClose();
        },
        options: {
          enabled: !busy,
          preventDefault: true,
        },
      },
    ],
    {
      enabled: true,
    },
  );

  const shortcutLabels = useMemo(
    () => ({
      close:
        shortcuts.find((shortcut) => shortcut.id === "close-reply")
          ?.displayHotkey ?? "Esc",
      submit:
        shortcuts.find((shortcut) => shortcut.id === "submit-reply")
          ?.displayHotkey ?? "Mod+Enter",
    }),
    [shortcuts],
  );

  async function handleSubmit() {
    const content = value.trim();

    if (!content || busy) {
      return;
    }

    setBusy(true);

    try {
      await onSubmit(content);
      setValue("");
    } catch {
      return;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("mt-2 space-y-2", className)}>
      <Textarea
        autoFocus
        aria-label={`Reply to ${authorName}`}
        onChange={(event) => setValue(event.target.value)}
        placeholder={`Reply to ${authorName}\u2026`}
        rows={3}
        size="sm"
        value={value}
      />

      <div className="flex items-center gap-2">
        <Button disabled={!canSubmit} onClick={() => void handleSubmit()} size="sm">
          {busy ? (
            <Loader2 className="animate-spin" />
          ) : (
            <CornerDownLeft className="size-4" />
          )}
          Reply
        </Button>

        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>

        <span className="ml-auto text-[10px] text-muted-foreground select-none">
          {shortcutLabels.submit} to submit · {shortcutLabels.close} to cancel
        </span>
      </div>
    </div>
  );
}
