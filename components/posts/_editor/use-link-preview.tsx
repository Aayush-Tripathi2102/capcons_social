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

// Client-side fetch timeout — must be slightly longer than the server's 10s
// global deadline so the server always responds first (with a fallback if
// needed) rather than the client just hanging with no resolution.
const FETCH_TIMEOUT_MS = 12_000;

export function useLinkPreview(editor: Editor | null) {
  const [preview, setPreview] = useState<LinkPreviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const lastUrl = useRef<string | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track the in-flight AbortController so we can cancel stale requests
  // when a new URL is detected before the previous fetch completes.
  const abortCtrl = useRef<AbortController | null>(null);

  const fetchPreview = useCallback(async (url: string) => {
    if (lastUrl.current === url) return;
    lastUrl.current = url;
    setIsDismissed(false);

    if (metaCache.has(url)) {
      const cached = metaCache.get(url);
      setPreview(cached?._blocked ? null : (cached ?? null));
      return;
    }

    // Cancel any previous in-flight request before starting a new one.
    // Without this, a slow previous request could resolve after the new one
    // and overwrite the correct preview with stale data.
    abortCtrl.current?.abort();
    const ctrl = new AbortController();
    abortCtrl.current = ctrl;

    // Hard client-side timeout — prevents the loading spinner from hanging
    // forever if the server is unresponsive or the network stalls.
    const timeoutId = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);

    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/metadata?url=${encodeURIComponent(url)}`,
        { signal: ctrl.signal },
      );
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error("Failed");
      const data: LinkPreviewData = await res.json();
      metaCache.set(url, data);
      setPreview(data._blocked || !data.title ? null : data);
    } catch (err) {
      clearTimeout(timeoutId);
      // AbortError means either our timeout fired or we cancelled the request
      // ourselves (new URL arrived). In both cases we don't want to cache null
      // or clear a preview that might already be showing for a newer URL.
      if ((err as Error).name === "AbortError") return;
      metaCache.set(url, null);
      setPreview(null);
    } finally {
      // Only clear loading state if this request is still the current one.
      // If a newer fetchPreview() call has already started, leave its loading
      // state alone.
      if (lastUrl.current === url) {
        setIsLoading(false);
      }
    }
  }, []);

  const dismiss = useCallback(() => {
    abortCtrl.current?.abort();
    setIsDismissed(true);
    setPreview(null);
    setIsLoading(false);
    lastUrl.current = null;
  }, []);

  const reset = useCallback(() => {
    abortCtrl.current?.abort();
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
          // Cancel any in-flight request — the URL was deleted
          abortCtrl.current?.abort();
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

  // Abort any pending fetch when the component unmounts to prevent
  // setState calls on an unmounted component.
  useEffect(() => {
    return () => {
      abortCtrl.current?.abort();
    };
  }, []);

  return { preview, isLoading, isDismissed, dismiss, reset };
}