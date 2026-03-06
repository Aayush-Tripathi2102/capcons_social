"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Editor } from "@tiptap/react";
import { Debouncer } from "@tanstack/pacer";
import { useMetadata } from "@/hooks/api/metadata";

// Re-export types for backward compatibility with UI components
export type { CardKind, LinkPreviewData } from "@/hooks/api/metadata";

const URL_REGEX =
  /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/gi;

/**
 * useLinkPreview
 *
 * Hook for the TipTap editor to manage link preview state.
 * Handles debouncing content changes using TanStack Pacer and delegating fetch to TanStack Query.
 *
 * @param editor - The TipTap editor instance.
 */
export function useLinkPreview(editor: Editor | null) {
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [isDismissed, setIsDismissed] = useState(false);

  // Delegate the actual fetching and caching to TanStack Query
  const { data: preview, isLoading } = useMetadata(
    isDismissed ? null : currentUrl,
  );

  const dismiss = useCallback(() => {
    setIsDismissed(true);
    setCurrentUrl(null);
  }, []);

  const reset = useCallback(() => {
    setIsDismissed(false);
    setCurrentUrl(null);
  }, []);

  // Use TanStack Pacer for professional debouncing
  // We use the Debouncer class directly to have access to the .cancel() method
  const debouncer = useMemo(
    () =>
      new Debouncer(
        (url: string | null) => {
          setCurrentUrl(url);
        },
        { wait: 700 },
      ),
    [],
  );

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      if (isDismissed) return;

      const text = editor.getText();
      URL_REGEX.lastIndex = 0;
      const urls = text.match(URL_REGEX);
      const first = urls?.[0] ?? null;

      debouncer.maybeExecute(first);
    };

    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
      debouncer.cancel();
    };
  }, [editor, isDismissed, debouncer]);

  return { preview, isLoading, isDismissed, dismiss, reset };
}
