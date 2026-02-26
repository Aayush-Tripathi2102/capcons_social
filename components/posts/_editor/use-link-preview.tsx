"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";

export type CardKind =
  | "large_image"
  | "summary"
  | "article"
  | "video"
  | "music"
  | "app";

export interface LinkPreviewData {
  url: string;
  title?: string | null;
  description?: string;
  image?: string;
  imageAlt?: string;
  siteName?: string;
  favicon?: string;
  appleTouchIcon?: string;
  twitterSite?: string;
  twitterCreator?: string;
  twitterCard?: string;
  cardKind: CardKind;
  ogType: string;
  videoUrl?: string;
  themeColor?: string;
  labels: { label: string; value: string }[];
  embedHtml?: string;
  authorName?: string;
  authorUrl?: string;
  providerName?: string;
  youtubeId?: string;
  article?: {
    author?: string;
    publishedTime?: string;
    section?: string;
    tag?: string;
  };
  music?: { musician?: string; album?: string; duration?: string };
  video?: { director?: string; duration?: string; videoUrl?: string };
  app?: { appStoreUrl?: string; playStoreUrl?: string; appName?: string };
  _blocked?: boolean;
}

const URL_REGEX =
  /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)/gi;

const metaCache = new Map<string, LinkPreviewData | null>();

export function useLinkPreview(editor: Editor | null) {
  const [preview, setPreview] = useState<LinkPreviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const lastUrl = useRef<string | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPreview = useCallback(async (url: string) => {
    if (lastUrl.current === url) return;
    lastUrl.current = url;
    setIsDismissed(false);

    if (metaCache.has(url)) {
      const cached = metaCache.get(url);
      setPreview(cached?._blocked ? null : (cached ?? null));
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
      if (!res.ok) throw new Error("Failed");
      const data: LinkPreviewData = await res.json();
      metaCache.set(url, data);
      setPreview(data._blocked || !data.title ? null : data);
    } catch {
      metaCache.set(url, null);
      setPreview(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const dismiss = useCallback(() => {
    setIsDismissed(true);
    setPreview(null);
    lastUrl.current = null;
  }, []);

  const reset = useCallback(() => {
    setPreview(null);
    setIsDismissed(false);
    setIsLoading(false);
    lastUrl.current = null;
  }, []);

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      if (isDismissed) return;
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        const text = editor.getText();
        URL_REGEX.lastIndex = 0;
        const urls = text.match(URL_REGEX);
        const first = urls?.[0] ?? null;

        if (!first) {
          setPreview(null);
          setIsLoading(false);
          lastUrl.current = null;
          return;
        }

        if (first !== lastUrl.current) {
          void fetchPreview(first);
        }
      }, 700);
    };

    editor.on("update", handleUpdate);
    return () => {
      editor.off("update", handleUpdate);
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [editor, fetchPreview, isDismissed]);

  return { preview, isLoading, isDismissed, dismiss, reset };
}
