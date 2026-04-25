"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { EditorContent, type Editor } from "@tiptap/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import {
  POST_EDITOR_CONTENT_CLASSNAME,
  usePostEditor,
} from "@/components/posts/_editor/use-post-editor";
import { Bold, Italic, Strikethrough, Smile } from "lucide-react";
import { EmojiPicker } from "@/components/posts/_editor/emoji-picker";

export const editorContainerVariants = cva(
  "group relative flex w-full flex-col overflow-hidden border transition-[background-color,border-color,box-shadow] duration-200 bg-transparent!",
  {
    variants: {
      variant: {
        default:
          "border-border bg-transparent shadow-xs focus-within:border-primary/35 focus-within:ring-4 focus-within:ring-primary/10",
        subtle:
          "border-border/60 bg-transparent! backdrop-blur-xs focus-within:border-primary/35 focus-within:ring-4 focus-within:ring-primary/8",
        elevated:
          "border-border/70 bg-background shadow-md shadow-black/5 focus-within:border-primary/35 focus-within:shadow-lg focus-within:shadow-primary/10",
        ghost:
          "border-transparent bg-transparent shadow-none focus-within:border-border/50 focus-within:bg-muted/25",
        bubble:
          "border-border/60 bg-background/95 shadow-sm focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10",
        bordered:
          "border-border/70 bg-background shadow-sm focus-within:border-primary/35 focus-within:ring-4 focus-within:ring-primary/10",
      },
      size: {
        sm: "rounded-3xl",
        md: "rounded-[1.35rem]",
        lg: "rounded-[1.7rem]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

const editorMainRowVariants = cva("flex w-full items-end bg-transparent!", {
  variants: {
    size: {
      sm: "gap-2",
      md: "gap-2.5",
      lg: "gap-3",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const editorWrapperVariants = cva(
  "relative min-w-0 grow cursor-text overflow-hidden bg-transparent! backdrop-blur-xs!",
  {
    variants: {
      size: {
        sm: "min-h-[3rem] px-3 py-2.5",
        md: "min-h-[3.75rem] px-4 py-3",
        lg: "min-h-[4.75rem] px-5 py-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const editorContentVariants = cva(
  [
    "w-full",
    "[&_.ProseMirror]:max-h-[8rem]",
    "[&_.ProseMirror]:overflow-y-auto",
    "[&_.ProseMirror]:focus:outline-none",
    "[&_.ProseMirror]:break-words",
    "[&_.ProseMirror]:whitespace-pre-wrap",
    "scrollbar-thin",
  ],
  {
    variants: {
      size: {
        sm: "[&_.ProseMirror]:min-h-5 [&_.ProseMirror]:text-[13px] [&_.ProseMirror]:leading-5",
        md: "[&_.ProseMirror]:min-h-6 [&_.ProseMirror]:text-sm [&_.ProseMirror]:leading-6",
        lg: "[&_.ProseMirror]:min-h-7 [&_.ProseMirror]:text-[15px] [&_.ProseMirror]:leading-7",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const editorPlaceholderVariants = cva(
  "pointer-events-none absolute truncate text-muted-foreground/70 transition-opacity duration-200 bg-transparent!",
  {
    variants: {
      size: {
        sm: "left-3 right-3 top-2.5 text-[13px]",
        md: "left-4 right-4 top-3 text-sm",
        lg: "left-5 right-5 top-4 text-[15px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const editorRightSectionVariants = cva("shrink-0 self-end bg-transparent!", {
  variants: {
    size: {
      sm: "pb-2 pr-2",
      md: "pb-2.5 pr-2.5",
      lg: "pb-3 pr-3",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const editorToolbarVariants = cva("flex items-center border-t", {
  variants: {
    variant: {
      default: "border-border/60",
      subtle: "border-border/50",
      elevated: "border-border/60",
      ghost: "border-transparent",
      bubble: "border-border/50",
      bordered: "border-border/60",
    },
    size: {
      sm: "gap-1 px-2 py-1.5",
      md: "gap-1.5 px-3 py-2",
      lg: "gap-2 px-4 py-2.5",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

const editorToolbarButtonVariants = cva(
  "inline-flex items-center justify-center rounded-full text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "hover:bg-muted hover:text-foreground",
        subtle: "hover:bg-background hover:text-foreground",
        elevated: "hover:bg-muted/80 hover:text-foreground",
        ghost: "hover:bg-muted/50 hover:text-foreground",
        bubble: "hover:bg-background hover:text-foreground",
        bordered: "hover:bg-muted/80 hover:text-foreground",
      },
      size: {
        sm: "size-7",
        md: "size-8",
        lg: "size-9",
      },
      active: {
        true: "bg-primary/10 text-primary",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      active: false,
    },
  },
);

export interface ControlledEditorInputProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "onSubmit">,
    VariantProps<typeof editorContainerVariants> {
  value?: string;
  onChange?: (text: string, html: string) => void;
  onSubmit?: (text: string, html: string) => void;
  canSubmit?: boolean;
  placeholder?: string;
  classNames?: {
    root?: string;
    mainRow?: string;
    editorWrapper?: string;
    editor?: string;
    placeholder?: string;
    rightSection?: string;
    toolbar?: string;
  };
  disabled?: boolean;
  charLimit?: number;
  showToolbar?: boolean;
  rightSection?: React.ReactNode;
  topSection?: React.ReactNode;
  bottomSection?: React.ReactNode;
}

export function ControlledEditorInput({
  value,
  onChange,
  onSubmit,
  canSubmit,
  placeholder,
  variant,
  size,
  className,
  classNames,
  disabled = false,
  charLimit = 2000,
  showToolbar = false,
  rightSection,
  topSection,
  bottomSection,
  ...props
}: ControlledEditorInputProps) {
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const editorRef = useRef<Editor | null>(null);

  const { editor } = usePostEditor({
    charLimit,
    initialContent: value || "",
    disabled,
    onUpdateCount: () => {},
    editorRef,
  });

  const isEditorReady = Boolean(editor);
  const [isFocused, setIsFocused] = useState(false);
  const [prevEditor, setPrevEditor] = useState<Editor | null>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  // Sync internal Tiptap state -> external onChange & internal isEmpty
  if (editor !== prevEditor) {
    setPrevEditor(editor);
    setIsEmpty(editor?.isEmpty ?? true);
  }

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      setIsEmpty(editor.isEmpty);
      if (onChange) {
        onChange(editor.getText(), editor.getHTML());
      }
    };
    
    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
    };
  }, [editor, onChange]);

  // Sync external value -> internal Tiptap state
  useEffect(() => {
    if (!editor || value === undefined) return;
    const currentText = editor.getText();
    if (value !== currentText) {
      if (value === "") {
        editor.commands.clearContent(true);
      } else {
        editor.commands.setContent(value, { emitUpdate: true });
      }
    }
  }, [value, editor]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey && editor?.isFocused) {
        e.preventDefault();
        if (editor && onSubmit && !disabled) {
          const text = editor.getText();
          const normalizedText = text.trim();
          const isAllowedToSubmit =
            typeof canSubmit === "boolean"
              ? canSubmit
              : normalizedText.length > 0;

          if (isAllowedToSubmit) {
            onSubmit(normalizedText, editor.getHTML());
          }
        }
      }
    },
    [canSubmit, disabled, editor, onSubmit],
  );

  const insertEmoji = useCallback(
    (emoji: string) => {
      editor?.chain().focus().insertContent(emoji).run();
      setIsEmojiOpen(false);
    },
    [editor],
  );

  return (
    <div
      className={cn(
        editorContainerVariants({ variant, size }),
        disabled && "pointer-events-none cursor-not-allowed opacity-70",
        className,
        classNames?.root,
      )}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {topSection}
      <div className={cn(editorMainRowVariants({ size }), classNames?.mainRow)}>
        <div
          className={cn(
            editorWrapperVariants({ size }),
            classNames?.editorWrapper,
          )}
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={() => setIsFocused(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              editor?.commands.focus("end");
            }
          }}
        >
          {!isFocused && isEmpty && (
            <div
              className={cn(
                editorPlaceholderVariants({ size }),
                classNames?.placeholder,
              )}
            >
              {placeholder || "Type a message..."}
            </div>
          )}
          {isEditorReady ? (
            <EditorContent
              editor={editor}
              className={cn(
                editorContentVariants({ size }),
                classNames?.editor,
              )}
            />
          ) : (
            <div
              className={cn(POST_EDITOR_CONTENT_CLASSNAME, "hidden opacity-0")}
            />
          )}
        </div>

        {rightSection && (
          <div
            className={cn(
              editorRightSectionVariants({ size }),
              classNames?.rightSection,
            )}
          >
            {rightSection}
          </div>
        )}
      </div>

      {showToolbar && (
        <div
          className={cn(
            editorToolbarVariants({ size, variant }),
            classNames?.toolbar,
          )}
        >
          <>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleBold().run()}
              className={cn(
                editorToolbarButtonVariants({
                  size,
                  variant,
                  active: Boolean(editor?.isActive("bold")),
                }),
              )}
              title="Bold"
              aria-pressed={editor?.isActive("bold") ?? false}
            >
              <Bold className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              className={cn(
                editorToolbarButtonVariants({
                  size,
                  variant,
                  active: Boolean(editor?.isActive("italic")),
                }),
              )}
              title="Italic"
              aria-pressed={editor?.isActive("italic") ?? false}
            >
              <Italic className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => editor?.chain().focus().toggleStrike().run()}
              className={cn(
                editorToolbarButtonVariants({
                  size,
                  variant,
                  active: Boolean(editor?.isActive("strike")),
                }),
              )}
              title="Strikethrough"
              aria-pressed={editor?.isActive("strike") ?? false}
            >
              <Strikethrough className="size-4" />
            </button>
            <div className="flex-1" />
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsEmojiOpen((o) => !o)}
                className={cn(
                  editorToolbarButtonVariants({
                    size,
                    variant,
                    active: Boolean(isEmojiOpen),
                  }),
                )}
                title="Emoji"
                aria-pressed={isEmojiOpen}
              >
                <Smile className="size-4" />
              </button>
              {isEmojiOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsEmojiOpen(false)}
                  />
                  <div className="absolute bottom-full right-0 mb-2 z-40 shadow-xl rounded-xl border bg-card backdrop-blur-md">
                    <EmojiPicker onSelect={insertEmoji} />
                  </div>
                </>
              )}
            </div>
          </>
        </div>
      )}

      {bottomSection ? (
        <div className="border-t border-border/50 px-3 py-3">
          {bottomSection}
        </div>
      ) : null}
    </div>
  );
}
