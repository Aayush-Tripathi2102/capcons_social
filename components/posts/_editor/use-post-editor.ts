"use client";

import { useCallback } from "react";
import { useEditor, ReactRenderer, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import CharacterCount from "@tiptap/extension-character-count";
import Mention from "@tiptap/extension-mention";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import tippy, { type Instance as TippyInstance } from "tippy.js";
import { HashtagExtension } from "./hashtag";
import { MentionList, type MentionListRef } from "./mention-list";
import { HashtagList, type HashtagListRef } from "./hashtag-list";
import type { MentionItem, HashtagItem } from "./types";

interface UsePostEditorProps {
  placeholder?: string;
  charLimit: number;
  initialContent?: string;
  disabled?: boolean;
  onMentionSearch?: (query: string) => Promise<MentionItem[]>;
  onHashtagSearch?: (query: string) => Promise<HashtagItem[]>;
  onUpdateCount: (count: number) => void;
  editorRef: React.MutableRefObject<Editor | null>;
}

export function usePostEditor({
  placeholder,
  charLimit,
  initialContent,
  disabled,
  onMentionSearch,
  onHashtagSearch,
  onUpdateCount,
  editorRef,
}: UsePostEditorProps) {
  const buildMentionSuggestion = useCallback(
    (onSearch?: (q: string) => Promise<MentionItem[]>) => ({
      items: async ({ query }: { query: string }) => {
        if (onSearch) return onSearch(query);
        return [
          {
            id: "1",
            label: "Alice Johnson",
            username: "alice",
            avatar: undefined,
          },
          {
            id: "2",
            label: "Bob Smith",
            username: "bsmith",
            avatar: undefined,
          },
          {
            id: "3",
            label: "Carol Williams",
            username: "carolw",
            avatar: undefined,
          },
        ].filter(
          (i) =>
            i.label.toLowerCase().includes(query.toLowerCase()) ||
            i.username.toLowerCase().includes(query.toLowerCase()),
        );
      },
      render: () => {
        let component: ReactRenderer<MentionListRef>;
        let popup: TippyInstance[];
        return {
          onStart: (props: any) => {
            component = new ReactRenderer(MentionList, {
              props,
              editor: props.editor,
            });
            if (!props.clientRect) return;
            popup = tippy("body", {
              getReferenceClientRect: props.clientRect,
              appendTo: () => document.body,
              content: component.element,
              showOnCreate: true,
              interactive: true,
              trigger: "manual",
              placement: "bottom-start",
              theme: "post-creator",
            });
          },
          onUpdate: (props: any) => {
            component.updateProps(props);
            if (!props.clientRect) return;
            popup[0]?.setProps({
              getReferenceClientRect: props.clientRect as () => DOMRect,
            });
          },
          onKeyDown: (props: { event: KeyboardEvent }) => {
            if (props.event.key === "Escape") {
              popup[0]?.hide();
              return true;
            }
            return component.ref?.onKeyDown(props) ?? false;
          },
          onExit: () => {
            popup[0]?.destroy();
            component.destroy();
          },
        };
      },
      command: ({
        editor,
        range,
        props,
      }: {
        editor: any;
        range: any;
        props: any;
      }) => {
        editor
          .chain()
          .focus()
          .insertContentAt(range, [
            {
              type: "mention",
              attrs: props,
            },
            {
              type: "text",
              text: " ",
            },
          ])
          .run();
      },
    }),
    [],
  );

  const buildHashtagSuggestion = useCallback(
    (onSearch?: (q: string) => Promise<HashtagItem[]>) => ({
      items: async ({ query }: { query: string }) => {
        if (onSearch) return onSearch(query);
        return [
          { id: "1", label: "nextjs", count: 128_500 },
          { id: "2", label: "typescript", count: 95_200 },
          { id: "3", label: "react", count: 210_000 },
          { id: "4", label: "tailwindcss", count: 74_000 },
          { id: "5", label: "webdev", count: 340_000 },
        ].filter((i) => i.label.toLowerCase().includes(query.toLowerCase()));
      },
      render: () => {
        let component: ReactRenderer<HashtagListRef>;
        let popup: TippyInstance[];
        return {
          onStart: (props: any) => {
            component = new ReactRenderer(HashtagList, {
              props,
              editor: props.editor,
            });
            if (!props.clientRect) return;
            popup = tippy("body", {
              getReferenceClientRect: props.clientRect,
              appendTo: () => document.body,
              content: component.element,
              showOnCreate: true,
              interactive: true,
              trigger: "manual",
              placement: "bottom-start",
              theme: "post-creator",
            });
          },
          onUpdate: (props: any) => {
            component.updateProps(props);
            if (!props.clientRect) return;
            popup[0]?.setProps({
              getReferenceClientRect: props.clientRect as () => DOMRect,
            });
          },
          onKeyDown: (props: { event: KeyboardEvent }) => {
            if (props.event.key === "Escape") {
              popup[0]?.hide();
              return true;
            }
            return component.ref?.onKeyDown(props) ?? false;
          },
          onExit: () => {
            popup[0]?.destroy();
            component.destroy();
          },
        };
      },
      char: "#",
      allow: ({ state, range }: { state: any; range: any }) => {
        const $from = state.doc.resolve(range.from);
        const type = state.schema.nodes.hashtag;
        return !!$from.parent.type.contentMatch.matchType(type);
      },
      command: ({
        editor,
        range,
        props,
      }: {
        editor: any;
        range: any;
        props: any;
      }) => {
        editor
          .chain()
          .focus()
          .insertContentAt(range, [
            {
              type: "hashtag",
              attrs: props,
            },
            {
              type: "text",
              text: " ",
            },
          ])
          .run();
      },
    }),
    [],
  );

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        hardBreak: { keepMarks: false },
      }),
      Placeholder.configure({
        placeholder,
        emptyNodeClass:
          "before:content-[attr(data-placeholder)] before:float-left before:text-zinc-400 dark:before:text-zinc-600 before:pointer-events-none before:h-0",
      }),
      CharacterCount.configure({ limit: charLimit }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class:
            "text-primary text-sm underline underline-offset-2 hover:text-primary cursor-pointer",
        },
      }),
      Mention.configure({
        HTMLAttributes: {
          class:
            "text-primary text-sm font-semibold bg-primary/10 dark:bg-primary/10 rounded px-0.5",
        },
        suggestion: buildMentionSuggestion(onMentionSearch),
      }),
      HashtagExtension.configure({
        HTMLAttributes: {
          class:
            "text-primary text-sm font-semibold bg-primary/10 dark:bg-primary/10 rounded px-0.5",
        },
        suggestion: buildHashtagSuggestion(onHashtagSearch),
      }),
    ],
    content: initialContent,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      onUpdateCount(editor.storage.characterCount.characters());
    },
    onCreate: ({ editor }) => {
      editorRef.current = editor;
      onUpdateCount(editor.storage.characterCount.characters());
    },
    editorProps: {
      attributes: {
        class: 
          "min-h-[3rem] text-sm max-h-[20rem] overflow-y-auto prose prose-sm dark:prose-invert max-w-none focus:outline-none text-zinc-900 dark:text-zinc-100 [&_.mention]:text-primary [&_.mention]:text-sm [&_.hashtag]:text-primary [&_.hashtag]:text-sm [&_a]:text-primary [&_a]:text-sm [&_a]:no-underline [&_a]:hover:underline",
      },
    },
  });

  return { editor };
}
