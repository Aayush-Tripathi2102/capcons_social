"use client";

import { useCallback, useReducer, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import type {
  MediaAttachment,
  MediaType,
  Poll,
  PollDuration,
  PollOption,
  PostAudience,
  PostCreatorState,
  PostCreatorSubmitData,
} from "./types";
import { PLATFORM_CONFIG } from "./types";
import { ContentType, useUploadFile, useUploadFileMulti } from "@/hooks/api";

type Action =
  | { type: "SET_AUDIENCE"; payload: PostAudience }
  | { type: "ADD_MEDIA"; payload: MediaAttachment }
  | { type: "REMOVE_MEDIA"; payload: string }
  | { type: "SET_POLL"; payload: Poll | null }
  | { type: "TOGGLE_POLL_OPEN" }
  | { type: "TOGGLE_EMOJI_OPEN" }
  | { type: "TOGGLE_GIF_OPEN" }
  | { type: "TOGGLE_PREVIEW" }
  | { type: "SET_SCHEDULED"; payload: boolean }
  | { type: "SET_SCHEDULED_AT"; payload: Date | null }
  | { type: "UPDATE_MEDIA"; payload: { id: string; url: string } }
  | { type: "RESET" };

const initialState: PostCreatorState = {
  content: "",
  audience: "everyone",
  media: [],
  poll: null,
  isScheduled: false,
  scheduledAt: null,
  isPollOpen: false,
  isEmojiOpen: false,
  isGifOpen: false,
  isPreviewOpen: false,
};

function reducer(state: PostCreatorState, action: Action): PostCreatorState {
  switch (action.type) {
    case "SET_AUDIENCE":
      return { ...state, audience: action.payload };
    case "ADD_MEDIA": {
      const config = PLATFORM_CONFIG;
      const maxMedia = config.supportsGifs ? 4 : 1;
      if (state.media.length >= maxMedia) return state;
      return { ...state, media: [...state.media, action.payload] };
    }
    case "REMOVE_MEDIA":
      return {
        ...state,
        media: state.media.filter((m) => m.id !== action.payload),
      };
    case "SET_POLL":
      return { ...state, poll: action.payload, isPollOpen: false };
    case "TOGGLE_POLL_OPEN":
      return {
        ...state,
        isPollOpen: !state.isPollOpen,
        isEmojiOpen: false,
        isGifOpen: false,
      };
    case "TOGGLE_EMOJI_OPEN":
      return {
        ...state,
        isEmojiOpen: !state.isEmojiOpen,
        isPollOpen: false,
        isGifOpen: false,
      };
    case "TOGGLE_GIF_OPEN":
      return {
        ...state,
        isGifOpen: !state.isGifOpen,
        isPollOpen: false,
        isEmojiOpen: false,
      };
    case "TOGGLE_PREVIEW":
      return { ...state, isPreviewOpen: !state.isPreviewOpen };
    case "SET_SCHEDULED":
      return { ...state, isScheduled: action.payload };
    case "SET_SCHEDULED_AT":
      return { ...state, scheduledAt: action.payload };
    case "UPDATE_MEDIA":
      return {
        ...state,
        media: state.media.map((m) =>
          m.id === action.payload.id ? { ...m, url: action.payload.url, isUploading: false } : m,
        ),
      };
    case "RESET":
      return initialState;
    default:
      return state;
  }
}

export interface UsePostCreatorReturn {
  state: PostCreatorState;
  editorRef: React.MutableRefObject<Editor | null>;
  platformConfig: typeof PLATFORM_CONFIG;
  charCount: number;
  charLimit: number;
  isOverLimit: boolean;
  canSubmit: boolean;
  setAudience: (audience: PostAudience) => void;
  addMedia: (file: File) => Promise<void>;
  removeMedia: (id: string) => void;
  setPoll: (poll: Poll | null) => void;
  togglePollOpen: () => void;
  toggleEmojiOpen: () => void;
  toggleGifOpen: () => void;
  togglePreview: () => void;
  insertEmoji: (emoji: string) => void;
  handleSubmit: (
    onSubmit?: (data: PostCreatorSubmitData) => void | Promise<void>,
  ) => Promise<void>;
  reset: () => void;
  updateCharCount: (count: number) => void;
}

export function usePostCreator(): UsePostCreatorReturn {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
  });
  const { mutateAsync: uploadFile } = useUploadFileMulti("useruploaded/posts");

  const handleUpload = useCallback(
    async ({
      file,
      contentType,
    }: {
      file: File;
      contentType: ContentType;
    }): Promise<string> => {
      const result = await uploadFile({
        contentType,
        fileOrUrl: file,
      });

      return result[0].url;
    },
    [uploadFile],
  );

  const editorRef = useRef<Editor | null>(null);
  const [charCount, setCharCount] = useState(0);

  const platformConfig = PLATFORM_CONFIG;
  const charLimit = platformConfig.maxLength;

  const updateCharCount = useCallback((count: number) => {
    setCharCount(count);
  }, []);

  const isOverLimit = charCount > charLimit;
  const isUploadingAny = state.media.some((m) => m.isUploading);
  const canSubmit = charCount > 0 && !isOverLimit && state.media.length <= 4 && !isUploadingAny;

  const setAudience = useCallback((audience: PostAudience) => {
    dispatch({ type: "SET_AUDIENCE", payload: audience });
  }, []);

  const addMedia = useCallback(
    async (file: File) => {
      const mediaType: MediaType = file.type.startsWith("video")
        ? "video"
        : "image";

      const id = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);

      const attachment: MediaAttachment = {
        id,
        type: mediaType,
        url: previewUrl,
        previewUrl: previewUrl,
        file,
        name: file.name,
        size: file.size,
        isUploading: true,
      };

      dispatch({ type: "ADD_MEDIA", payload: attachment });

      try {
        const remoteUrl = await handleUpload({
          file,
          contentType: mediaType as ContentType,
        });
        dispatch({ type: "UPDATE_MEDIA", payload: { id, url: remoteUrl } });
      } catch (error) {
        console.error("Upload failed:", error);
        dispatch({ type: "REMOVE_MEDIA", payload: id });
      }
    },
    [handleUpload],
  );

  const removeMedia = useCallback((id: string) => {
    dispatch({ type: "REMOVE_MEDIA", payload: id });
  }, []);

  const setPoll = useCallback((poll: Poll | null) => {
    dispatch({ type: "SET_POLL", payload: poll });
  }, []);

  const togglePollOpen = useCallback(() => {
    dispatch({ type: "TOGGLE_POLL_OPEN" });
  }, []);

  const toggleEmojiOpen = useCallback(() => {
    dispatch({ type: "TOGGLE_EMOJI_OPEN" });
  }, []);

  const toggleGifOpen = useCallback(() => {
    dispatch({ type: "TOGGLE_GIF_OPEN" });
  }, []);

  const togglePreview = useCallback(() => {
    dispatch({ type: "TOGGLE_PREVIEW" });
  }, []);

  const insertEmoji = useCallback((emoji: string) => {
    editorRef.current?.chain().focus().insertContent(emoji).run();
    dispatch({ type: "TOGGLE_EMOJI_OPEN" });
  }, []);

  const handleSubmit = useCallback(
    async (
      onSubmit?: (data: PostCreatorSubmitData) => void | Promise<void>,
    ) => {
      const editor = editorRef.current;
      if (!editor) return;

      const htmlContent = editor.getHTML();
      const textContent = editor.getText({
        textSerializers: {
          // mention: () => "",
          hashtag: () => "",
        },
      });

      const mentions: string[] = [];
      const hashtags: string[] = [];
      editor.state.doc.descendants((node) => {
        if (node.type.name === "mention") mentions.push(node.attrs.label);
        if (node.type.name === "hashtag") hashtags.push(node.attrs.label);
      });

      const data: PostCreatorSubmitData = {
        content: textContent.trim(),
        htmlContent,
        audience: state.audience,
        media: state.media,
        poll: state.poll,
        scheduledAt: state.isScheduled ? state.scheduledAt : null,
        mentions,
        hashtags,
      };

      await onSubmit?.(data);
    },
    [state],
  );

  const reset = useCallback(() => {
    editorRef.current?.commands.clearContent();
    dispatch({ type: "RESET" });
  }, []);

  return {
    state,
    editorRef,
    platformConfig,
    charCount,
    charLimit,
    isOverLimit,
    canSubmit,
    setAudience,
    addMedia,
    removeMedia,
    setPoll,
    togglePollOpen,
    toggleEmojiOpen,
    toggleGifOpen,
    togglePreview,
    insertEmoji,
    handleSubmit,
    reset,
    updateCharCount,
  };
}
