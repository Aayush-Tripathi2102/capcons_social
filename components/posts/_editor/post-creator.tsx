"use client";

import {
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { EditorContent } from "@tiptap/react";
import {
  Image as ImageIcon,
  Smile,
  BarChart2,
  Link as LinkIcon,
  X,
  Send,
  EyeOff,
  AtSign,
  Hash,
  Eye as EyeIcon,
  Bold,
  Italic,
  Strikethrough,
  Code as CodeIcon,
  Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PollBuilder } from "./poll-builder";
import { MediaGrid } from "./media-grid";
import { EmojiPicker } from "./emoji-picker";
import { usePostCreator } from "./use-post-creator";
import {
  POST_EDITOR_CONTENT_CLASSNAME,
  usePostEditor,
} from "./use-post-editor";
import type { PostCreatorProps } from "./types";
import { CreatorAvatar } from "../creatorAvatar";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { type Editor } from "@tiptap/react";
import { Separator } from "@/components/ui/separator";
import { PollComponent } from "../_components/PollComponent";
import { PollOption } from "../_components/type";
import { useLinkPreview } from "./LinkPreview/useLinkPreview";
import {
  LinkPreviewCard,
  LinkPreviewSkeleton,
} from "./LinkPreview/LinkPreviewCard";

function CharacterCountRing({
  count,
  limit,
}: {
  count: number;
  limit: number;
}) {
  const pct = Math.min(count / limit, 1);
  const r = 14;
  const circ = 2 * Math.PI * r;
  const stroke = circ * (1 - pct);
  const isNearLimit = count > limit * 0.8;
  const isOverLimit = count > limit;
  const remaining = limit - count;

  return (
    <div className="relative flex items-center justify-center size-6">
      <svg className="size-9 -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-zinc-100 dark:text-zinc-800"
        />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          strokeWidth="2.5"
          strokeDasharray={circ}
          strokeDashoffset={stroke}
          strokeLinecap="round"
          className={cn(
            "transition-all duration-150",
            isOverLimit
              ? "stroke-red-500"
              : isNearLimit
                ? "stroke-amber-500"
                : "stroke-primary",
          )}
        />
      </svg>
      {isNearLimit && (
        <span
          className={cn(
            "absolute text-[10px] font-bold tabular-nums",
            isOverLimit ? "text-red-500" : "text-amber-500",
          )}
        >
          {remaining < 0 ? remaining : remaining < 20 ? remaining : ""}
        </span>
      )}
    </div>
  );
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  children,
  title,
  className,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={cn(
        "size-8 flex cursor-pointer items-center justify-center rounded-lg transition-all",
        "text-zinc-500 dark:text-zinc-400",
        "hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-700 dark:hover:text-zinc-200",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        active &&
          "bg-primary/10 dark:bg-primary/10 text-primary dark:text-primary/80",
        className,
      )}
    >
      {children}
    </button>
  );
}

function PollPreview({
  poll,
  onRemove,
}: {
  poll: NonNullable<ReturnType<typeof usePostCreator>["state"]["poll"]>;
  onRemove: () => void;
}) {
  const previewOptions: PollOption[] = poll.options.map((opt) => ({
    id: opt.id,
    name: opt.text,
    votes: 0,
  }));

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BarChart2 className="size-3.5 text-primary" />
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
            Poll · {poll.duration} duration
          </span>
        </div>
        <button
          onClick={onRemove}
          className="size-5 rounded flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40 text-zinc-400 hover:text-red-500 transition-colors"
        >
          <X className="size-3" />
        </button>
      </div>

      <div className="pointer-events-none select-none">
        <PollComponent
          options={previewOptions}
          showPercentage={true}
          allowRevote={false}
          isVoted={false}
          endsIn={poll.duration}
        />
      </div>
    </div>
  );
}

export function PostCreator({
  placeholder = "What's on your mind?",
  maxLength,
  initialContent = "",
  avatarUrl,
  userName,
  username,
  onSubmit,
  onCancel,
  onMentionSearch,
  onHashtagSearch,
  disabled = false,
  className,
  showOptions = true,
  showHeader = true,
  submitBtnText = "Post",
  quotedPost,
}: PostCreatorProps) {
  const {
    state,
    editorRef,
    platformConfig,
    charLimit: _rawCharLimit,
    insertEmoji,
    handleSubmit,
    reset,
    updateCharCount,
    addMedia,
    removeMedia,
    setPoll,
    togglePollOpen,
    toggleEmojiOpen,
  } = usePostCreator();

  const charLimit = maxLength ?? _rawCharLimit;

  const { editor } = usePostEditor({
    charLimit,
    initialContent,
    disabled,
    onMentionSearch,
    onHashtagSearch,
    onUpdateCount: updateCharCount,
    editorRef: editorRef as React.MutableRefObject<Editor | null>,
  });

  const {
    preview: linkPreview,
    isLoading: isPreviewLoading,
    dismiss: dismissLinkPreview,
    reset: resetLinkPreview,
  } = useLinkPreview(editor ?? null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  // ── ADDED: dedicated hidden input for GIF-only picking ────────────────────
  const gifInputRef = useRef<HTMLInputElement>(null);
  // ─────────────────────────────────────────────────────────────────────────

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditorFocused, setIsEditorFocused] = useState(false);

  const charCount = editor?.storage.characterCount.characters() ?? 0;
  const actualIsOverLimit = charCount > charLimit;
  const isUploadingAny = state.media.some((m) => m.isUploading);
  const isEditorReady = Boolean(editor);
  const shouldShowPlaceholder =
    !initialContent.trim() &&
    (!isEditorReady || ((editor?.isEmpty ?? false) && !isEditorFocused));
  const actualCanSubmit =
    !disabled &&
    !isSubmitting &&
    !isUploadingAny &&
    charCount > 0 &&
    !actualIsOverLimit;

  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: ReactDragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || state.media.length >= 4) return;
    setIsDragging(true);
  }, [disabled, state.media.length]);

  const handleDragLeave = useCallback((e: ReactDragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: ReactDragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled || state.media.length >= 4) return;

    const files = Array.from(e.dataTransfer.files).filter(f => 
      f.type.startsWith("image/") || f.type.startsWith("video/")
    );
    
    const availableSlots = 4 - state.media.length;
    const filesToAdd = files.slice(0, availableSlots);
    
    filesToAdd.forEach((f) => addMedia(f));
  }, [addMedia, disabled, state.media.length]);

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      files.forEach((f) => addMedia(f));
      e.target.value = "";
    },
    [addMedia],
  );

  // ── ADDED: GIF file handler — single pick, feeds same addMedia ────────────
  const handleGifChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) addMedia(file);
      e.target.value = "";
    },
    [addMedia],
  );
  // ─────────────────────────────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (!actualCanSubmit) return;
        void handleOnSubmit();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [actualCanSubmit],
  );

  const handleOnSubmit = useCallback(async () => {
    if (!actualCanSubmit) return;
    setIsSubmitting(true);
    try {
      await handleSubmit(onSubmit);
      reset();
      resetLinkPreview();
    } finally {
      setIsSubmitting(false);
    }
  }, [actualCanSubmit, handleSubmit, onSubmit, reset, resetLinkPreview]);

  const formattingActions = [
    {
      icon: Bold,
      label: "Bold",
      action: () => editor?.chain().focus().toggleBold().run(),
      isActive: () => editor?.isActive("bold") ?? false,
    },
    {
      icon: Italic,
      label: "Italic",
      action: () => editor?.chain().focus().toggleItalic().run(),
      isActive: () => editor?.isActive("italic") ?? false,
    },
    {
      icon: Strikethrough,
      label: "Strike",
      action: () => editor?.chain().focus().toggleStrike().run(),
      isActive: () => editor?.isActive("strike") ?? false,
    },
    {
      icon: CodeIcon,
      label: "Code",
      action: () => editor?.chain().focus().toggleCode().run(),
      isActive: () => editor?.isActive("code") ?? false,
    },
    {
      icon: Minus,
      label: "Divider",
      action: () => {},
      isActive: () => false,
      isDivider: true,
    },
    {
      icon: LinkIcon,
      label: "Insert link",
      action: () => {
        const url = window.prompt("Enter URL:");
        if (url) {
          editor
            ?.chain()
            .focus()
            .setLink({ href: url, target: "_blank" })
            .run();
        }
      },
      isActive: () => editor?.isActive("link") ?? false,
    },
    {
      icon: AtSign,
      label: "Mention someone",
      action: () => {
        editor?.chain().focus().insertContent("@").run();
      },
      isActive: () => false,
    },
    {
      icon: Hash,
      label: "Add hashtag",
      action: () => {
        editor?.chain().focus().insertContent("#").run();
      },
      isActive: () => false,
    },
  ] as const;

  return (
    <div
      role="presentation"
      className={cn(
        "relative border-t! border-border!",
        "transition-shadow duration-200 focus-within:border-zinc-300 dark:focus-within:border-zinc-700",
        isDragging && "ring-2 ring-primary bg-primary/5",
        className,
      )}
      onKeyDown={handleKeyDown}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm border-2 border-dashed border-primary rounded-xl m-2 pointer-events-none">
          <div className="flex flex-col items-center text-primary">
            <ImageIcon className="size-8 mb-2" />
            <span className="font-medium text-sm">Drop images or videos here</span>
          </div>
        </div>
      )}
     {showHeader && <div className="flex items-center justify-between px-4 pt-3.5 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
        <CreatorAvatar
          src={avatarUrl}
          alt={userName ?? "User"}
          name={userName ?? "You"}
          className="border! border-border!"
          size="md"
          username={username}
        />
        {/* <div className="flex items-center gap-0.5 px-3 py-1.5  flex-wrap">
          {formattingActions.map((action) => {
            if ("isDivider" in action && action.isDivider) {
              return (
                <div
                  key={action.label}
                  className="w-px h-5 bg-zinc-200 dark:bg-zinc-800 mx-1"
                />
              );
            }
            const Icon = action.icon;
            return (
              <ToolbarButton
                key={action.label}
                onClick={action.action as () => void}
                active={action.isActive()}
                title={action.label}
              >
                <Icon className="size-3.5 stroke-2" />
              </ToolbarButton>
            );
          })}
        </div> */}
      </div>}

      {quotedPost && (
        <div className="px-4 py-3">
          <div className="rounded-2xl border border-border overflow-hidden">
            {quotedPost}
          </div>
        </div>
      )}

      <div className="px-4 py-3">
        <div
          className="relative"
          onFocusCapture={() => setIsEditorFocused(true)}
          onBlurCapture={() => setIsEditorFocused(false)}
        >
          {shouldShowPlaceholder ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden text-ellipsis whitespace-nowrap text-sm leading-6 text-zinc-400 dark:text-zinc-600"
            >
              {placeholder}
            </div>
          ) : null}
          {isEditorReady ? (
            <EditorContent editor={editor} />
          ) : (
            <div
              aria-hidden="true"
              className={cn(POST_EDITOR_CONTENT_CLASSNAME, "invisible")}
            >
              &nbsp;
            </div>
          )}
        </div>
      </div>


      {(isPreviewLoading || linkPreview || showOptions) && (
        <div className="px-4 pb-3">
          {isPreviewLoading && !linkPreview ? (
            <LinkPreviewSkeleton />
          ) : linkPreview ? (
            <LinkPreviewCard
              data={linkPreview}
              onDismiss={dismissLinkPreview}
            />
          ) : null}
        </div>
      )}

      {state.media.length > 0 && showOptions && (
        <div className="px-4 pb-3">
          <MediaGrid media={state.media} onRemove={removeMedia} />
        </div>
      )}

      {state.poll && showOptions && (
        <div className="px-4 pb-3">
          <PollPreview poll={state.poll} onRemove={() => setPoll(null)} />
        </div>
      )}

      {state.isPollOpen && showOptions && (
        <div className="px-4 pb-3">
          <PollBuilder onSave={setPoll} onCancel={togglePollOpen} />
        </div>
      )}

      {state.isEmojiOpen && showOptions && (
        <>
          <button
            type="button"
            aria-label="Close emoji picker"
            className="fixed inset-0 z-30 cursor-default"
            onClick={toggleEmojiOpen}
          />
          <div className="absolute left-20 top-36 z-40">
            <EmojiPicker onSelect={insertEmoji} />
          </div>
        </>
      )}

      <div className="flex items-center justify-between px-3 py-2.5 border-t border-zinc-100 dark:border-zinc-800/80">
        {showOptions && (
          <div className="flex items-center gap-0.5">
            {/* Image / video input — unchanged */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
              disabled={disabled || state.media.length >= 4}
            />

            {/* ── ADDED: GIF-only hidden input (single file, no multiple) ─────── */}
            <input
              ref={gifInputRef}
              type="file"
              accept="image/gif"
              className="hidden"
              onChange={handleGifChange}
              disabled={disabled || state.media.length >= 4}
            />
            {/* ────────────────────────────────────────────────────────────────── */}

            <ToolbarButton
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || state.media.length >= 4}
              title="Add image or video"
            >
              <ImageIcon className="size-4" />
            </ToolbarButton>

            {platformConfig.supportsGifs && (
              <ToolbarButton
                // ── CHANGED: was toggleGifOpen, now opens the GIF file picker ──
                onClick={() => gifInputRef.current?.click()}
                // Keep active state tied to whether a GIF is in the media list
                active={state.media.some((m) => m.file?.type === "image/gif")}
                disabled={disabled || state.media.length >= 4}
                title="Add GIF from your device"
              >
                <span className="text-[0.6875rem] font-bold tracking-tight">
                  GIF
                </span>
              </ToolbarButton>
            )}

            <ToolbarButton
              onClick={toggleEmojiOpen}
              active={state.isEmojiOpen}
              disabled={disabled}
              title="Add emoji"
            >
              <Smile className="size-4" />
            </ToolbarButton>

            {platformConfig.supportsPolls && !state.poll && (
              <ToolbarButton
                onClick={togglePollOpen}
                active={state.isPollOpen}
                disabled={disabled || state.media.length > 0}
                title="Create poll"
              >
                <BarChart2 className="size-4" />
              </ToolbarButton>
            )}
            <Separator orientation="vertical" className={"h-5"} />
            <ToolbarButton onClick={() => {}} title="Preview post">
              {state.isPreviewOpen ? (
                <EyeOff className="size-4" />
              ) : (
                <EyeIcon className="size-4" />
              )}
            </ToolbarButton>
          </div>
        )}

        <div className="flex items-center w-full justify-end gap-3">
          {charCount > 0 && (
            <CharacterCountRing count={charCount} limit={charLimit} />
          )}

          {onCancel && (
            <button
              onClick={onCancel}
              className={cn(
                "px-4 py-1.5 text-sm font-medium rounded-full transition-all",
                "border border-zinc-200 dark:border-zinc-800",
                "text-zinc-700 dark:text-zinc-300",
                "hover:bg-zinc-100 dark:hover:bg-zinc-900",
              )}
            >
              Cancel
            </button>
          )}

          <Button
            onClick={handleOnSubmit}
            disabled={!actualCanSubmit}
            size={"sm"}
            className="rounded-full text-white"
          >
            {isSubmitting ? <Spinner /> : <Send className="size-3.5" />}
            {isSubmitting ? "Posting…" : submitBtnText}
          </Button>
        </div>
      </div>
    </div>
  );
}
