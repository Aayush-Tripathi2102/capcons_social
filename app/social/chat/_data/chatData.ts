import { MediaLink, MediaImage, MediaVideo } from "@/components/posts/_components/type";
import type { MediaAttachment, MediaType } from "@/components/posts/_editor/types";


export const CURRENT_USER_ID = "me";
export const CHAT_GROUP_GAP_MINUTES = 5;

export type ChatThreadType = "user" | "circle";
export type ChatMessageStatus =
  | "sending"
  | "sent"
  | "delivered"
  | "read"
  | "failed";
export type ChatAttachment = MediaAttachment;

export interface ChatParticipant {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  verified?: boolean;
}

export interface ChatForwardedFrom {
  name: string;
  handle?: string;
}

export type ChatMessage = {
  id: string;
  serverMessageId?: string;
  roomId: string;
  senderId: string;
  isMe?: boolean;
  content: string;
  createdAt: string;
  status: ChatMessageStatus;
  media?: {
    images?: MediaImage[];
    videos?: MediaVideo[];
  };
  replyToId?: string;
  forwardedFrom?: ChatForwardedFrom;
  deletedForEveryone?: boolean;
  linkPreview?: MediaLink;
} & (
  | { chatType: "dm" }
  | { chatType: "group"; username?: string; pfp?: string; userId?: string }
);

export interface ChatThread {
  id: string;
  type: ChatThreadType;
  linkPreview?: MediaLink;
  participantId: string;
  title: string;
  handle: string;
  avatarUrl: string;
  verified?: boolean;
  unreadCount: number;
  updatedAt: string;
  preview: string;
}

const chatUrlMatcher = /(https?:\/\/[^\s]+)/;
const videoExtensionMatcher = /\.(mp4|webm|mov|m4v|avi|mkv)(?:\?|#|$)/i;
const gifExtensionMatcher = /\.gif(?:\?|#|$)/i;

function inferAttachmentType(url: string): MediaType {
  if (gifExtensionMatcher.test(url)) {
    return "gif";
  }

  if (videoExtensionMatcher.test(url)) {
    return "video";
  }

  return "image";
}

export function createChatMediaFromObjectLinks(
  objectLinks?: string[],
): { images?: { url: string }[]; videos?: { url: string }[] } | undefined {
  if (!objectLinks?.length) {
    return undefined;
  }

  const images: { url: string }[] = [];
  const videos: { url: string }[] = [];

  for (const url of objectLinks) {
    if (inferAttachmentType(url) === "video") {
      videos.push({ url });
    } else {
      images.push({ url });
    }
  }

  return {
    ...(images.length ? { images } : {}),
    ...(videos.length ? { videos } : {}),
  };
}

export function getChatMessagePreview(message: ChatMessage) {
  if (message.deletedForEveryone) {
    return "Message deleted";
  }

  const normalizedText = message.content.replace(/\s+/g, " ").trim();

  if (message.forwardedFrom) {
    return `Forwarded: ${normalizedText}`;
  }

  return normalizedText;
}

export function createChatLinkPreviewFromText(text: string): MediaLink | undefined {
  const match = text.match(chatUrlMatcher);
  const url = match?.[0];

  if (!url) {
    return undefined;
  }

  try {
    const parsedUrl = new URL(url);
    const normalizedPath = parsedUrl.pathname.replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
    const lastPathSegment = normalizedPath.split("/").filter(Boolean).at(-1);
    const prettyTitle = lastPathSegment
      ? lastPathSegment
          .replace(/[-_]+/g, " ")
          .replace(/\.[a-z0-9]+$/i, "")
          .replace(/\b\w/g, (character) => character.toUpperCase())
      : parsedUrl.hostname.replace(/^www\./, "");

    return {
      url,
      domain: parsedUrl.hostname.replace(/^www\./, ""),
      title: prettyTitle,
      description: "Shared in chat",
    };
  } catch {
    return {
      url,
      title: url,
    };
  }
}