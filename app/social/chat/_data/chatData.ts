import { MediaLink } from "@/components/posts/_components/type";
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

export interface ChatMessage {
  id: string;
  serverMessageId?: string;
  threadId: string;
  senderId: string;
  isMe?: boolean;
  text: string;
  createdAt: string;
  status: ChatMessageStatus;
  attachments?: ChatAttachment[];
  replyToId?: string;
  forwardedFrom?: ChatForwardedFrom;
  deletedForEveryone?: boolean;
  linkPreview?: MediaLink;
}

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

const baseNow = new Date();

const minutesAgo = (minutes: number) => new Date(baseNow.getTime() - minutes * 60 * 1000).toISOString();
const hoursAgo = (hours: number) => new Date(baseNow.getTime() - hours * 60 * 60 * 1000).toISOString();
const daysAgo = (days: number) => new Date(baseNow.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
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

function getAttachmentName(url: string, fallbackIndex: number) {
  try {
    const parsedUrl = new URL(url);
    const rawName = parsedUrl.pathname.split("/").filter(Boolean).at(-1);
    return rawName || `attachment-${fallbackIndex + 1}`;
  } catch {
    return `attachment-${fallbackIndex + 1}`;
  }
}

export function createChatAttachmentsFromObjectLinks(
  objectLinks?: string[],
): ChatAttachment[] {
  if (!objectLinks?.length) {
    return [];
  }

  return objectLinks.map((url, index) => ({
    id: `${url}-${index}`,
    type: inferAttachmentType(url),
    url,
    previewUrl: url,
    name: getAttachmentName(url, index),
  }));
}

export const chatParticipants: Record<string, ChatParticipant> = {
  [CURRENT_USER_ID]: {
    id: CURRENT_USER_ID,
    name: "You",
    handle: "capcons",
    avatarUrl:
      "https://images.unsplash.com/photo-1511367461989-f85a21fda167?w=128&h=128&fit=crop&crop=faces&q=80",
    verified: true,
  },
  redhair: {
    id: "redhair",
    name: "Vipin Bhati",
    handle: "Redhair",
    avatarUrl:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=128&h=128&fit=crop&crop=faces&q=80",
    verified: true,
  },
  conceptkart: {
    id: "conceptkart",
    name: "ConceptKart",
    handle: "ConceptKart024",
    avatarUrl:
      "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?w=128&h=128&fit=crop&crop=faces&q=80",
  },
  floraCircle: {
    id: "floraCircle",
    name: "Flora Product Circle",
    handle: "flora-design",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=128&h=128&fit=crop&crop=faces&q=80",
    verified: true,
  },
  chainsawClub: {
    id: "chainsawClub",
    name: "Chainsaw Fans",
    handle: "chainsaw-circle",
    avatarUrl:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=128&h=128&fit=crop&crop=faces&q=80",
  },
};

const chatMessagesByThreadIdSeed: Record<string, ChatMessage[]> = {
  redhair: [
    {
      id: "redhair-1",
      threadId: "redhair",
      senderId: "redhair",
      text: "Hey! Ready to check the new storyboard?",
      createdAt: hoursAgo(3.2),
      status: "read",
    },
    {
      id: "redhair-2",
      threadId: "redhair",
      senderId: "redhair",
      text: "Action sample is looking sharp. Can you send the export link too?",
      createdAt: hoursAgo(3.17),
      status: "read",
    },
    {
      id: "redhair-3",
      threadId: "redhair",
      senderId: CURRENT_USER_ID,
      text: "Sent it here: https://x.com/callmeconsonant/status/2044895264301826140?s=20",
      createdAt: hoursAgo(3.05),
      status: "read",
    },
    {
      id: "redhair-4",
      threadId: "redhair",
      senderId: CURRENT_USER_ID,
      text: "Also pushed the moodboard references in the same file.",
      createdAt: hoursAgo(3.03),
      status: "read",
    },
    {
      id: "redhair-5",
      threadId: "redhair",
      senderId: "redhair",
      text: "Perfect. Replying here so I do not lose the thread.",
      createdAt: hoursAgo(2.75),
      status: "read",
      replyToId: "redhair-3",
    },
    {
      id: "redhair-6",
      threadId: "redhair",
      senderId: "redhair",
      text: "Need one more version with a brighter sky plate.",
      createdAt: hoursAgo(2.73),
      status: "read",
    },
    {
      id: "redhair-7",
      threadId: "redhair",
      senderId: CURRENT_USER_ID,
      text: "Forwarding the old reference for that.",
      createdAt: hoursAgo(2.35),
      status: "read",
      forwardedFrom: {
        name: "Flora Product Circle",
        handle: "flora-design",
      },
    },
    {
      id: "redhair-8",
      threadId: "redhair",
      senderId: CURRENT_USER_ID,
      text: "This one should help with the lighting direction.",
      createdAt: hoursAgo(2.33),
      status: "read",
    },
    {
      id: "redhair-9",
      threadId: "redhair",
      senderId: "redhair",
      text: "yes this works",
      createdAt: minutesAgo(24),
      status: "delivered",
    },
    {
      id: "redhair-10",
      threadId: "redhair",
      senderId: "redhair",
      text: "Drop the final render once the export finishes.",
      createdAt: minutesAgo(22),
      status: "delivered",
    },
  ],
  conceptkart: [
    {
      id: "conceptkart-1",
      threadId: "conceptkart",
      senderId: "conceptkart",
      text: "Did you finish the Hi-Fi wireframes for the flora app?",
      createdAt: minutesAgo(90),
      status: "read",
    },
    {
      id: "conceptkart-2",
      threadId: "conceptkart",
      senderId: CURRENT_USER_ID,
      text: "Almost. I am polishing the onboarding flow now.",
      createdAt: minutesAgo(84),
      status: "read",
    },
    {
      id: "conceptkart-3",
      threadId: "conceptkart",
      senderId: "conceptkart",
      text: "Cool. Share the preview when ready.",
      createdAt: minutesAgo(80),
      status: "delivered",
    },
  ],
  "flora-design": [
    {
      id: "flora-1",
      threadId: "flora-design",
      senderId: "floraCircle",
      text: "Welcome to the sprint room. Pin final assets here only.",
      createdAt: hoursAgo(6),
      status: "read",
    },
    {
      id: "flora-2",
      threadId: "flora-design",
      senderId: CURRENT_USER_ID,
      text: "Noted. I will keep all exports in this thread.",
      createdAt: hoursAgo(5.7),
      status: "read",
    },
    {
      id: "flora-3",
      threadId: "flora-design",
      senderId: "floraCircle",
      text: "Please review the handoff checklist before tonight.",
      createdAt: minutesAgo(75),
      status: "delivered",
    },
  ],
  "chainsaw-circle": [
    {
      id: "chainsaw-1",
      threadId: "chainsaw-circle",
      senderId: "chainsawClub",
      text: "Weekly watch party starts in twenty minutes.",
      createdAt: daysAgo(1),
      status: "read",
    },
    {
      id: "chainsaw-2",
      threadId: "chainsaw-circle",
      senderId: CURRENT_USER_ID,
      text: "I will join after I wrap this design pass.",
      createdAt: hoursAgo(23.5),
      status: "read",
    },
  ],
};

export function getChatMessagePreview(message: ChatMessage) {
  if (message.deletedForEveryone) {
    return "Message deleted";
  }

  const normalizedText = message.text.replace(/\s+/g, " ").trim();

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

function buildThread(thread: Omit<ChatThread, "preview" | "updatedAt">): ChatThread {
  const messages = chatMessagesByThreadIdSeed[thread.id] ?? [];
  const latestMessage = messages[messages.length - 1];

  return {
    ...thread,
    preview: latestMessage ? getChatMessagePreview(latestMessage) : "No messages yet",
    updatedAt: latestMessage?.createdAt ?? baseNow.toISOString(),
  };
}

export const demoChatThreads: ChatThread[] = [
  buildThread({
    id: "redhair",
    type: "user",
    participantId: "redhair",
    title: chatParticipants.redhair.name,
    handle: chatParticipants.redhair.handle,
    avatarUrl: chatParticipants.redhair.avatarUrl,
    verified: chatParticipants.redhair.verified,
    unreadCount: 6,
  }),
  buildThread({
    id: "conceptkart",
    type: "user",
    participantId: "conceptkart",
    title: chatParticipants.conceptkart.name,
    handle: chatParticipants.conceptkart.handle,
    avatarUrl: chatParticipants.conceptkart.avatarUrl,
    verified: chatParticipants.conceptkart.verified,
    unreadCount: 0,
  }),
  buildThread({
    id: "flora-design",
    type: "circle",
    participantId: "floraCircle",
    title: chatParticipants.floraCircle.name,
    handle: chatParticipants.floraCircle.handle,
    avatarUrl: chatParticipants.floraCircle.avatarUrl,
    verified: chatParticipants.floraCircle.verified,
    unreadCount: 12,
  }),
  buildThread({
    id: "chainsaw-circle",
    type: "circle",
    participantId: "chainsawClub",
    title: chatParticipants.chainsawClub.name,
    handle: chatParticipants.chainsawClub.handle,
    avatarUrl: chatParticipants.chainsawClub.avatarUrl,
    verified: chatParticipants.chainsawClub.verified,
    unreadCount: 3,
  }),
].sort((first, second) => second.updatedAt.localeCompare(first.updatedAt));

export const demoPrivateChatThreads = demoChatThreads.filter(
  (thread) => thread.type === "user",
);

export const demoCircleChatThreads = demoChatThreads.filter(
  (thread) => thread.type === "circle",
);

export function getChatThreadById(threadId: string) {
  return demoChatThreads.find((thread) => thread.id === threadId);
}

export function getChatParticipantById(participantId: string) {
  return chatParticipants[participantId];
}

export function getDemoMessagesForThread(threadId: string) {
  return (chatMessagesByThreadIdSeed[threadId] ?? []).map((message) => {
    const linkPreview = message.linkPreview || createChatLinkPreviewFromText(message.text);
    return {
      ...message,
      linkPreview,
      forwardedFrom: message.forwardedFrom
        ? { ...message.forwardedFrom }
        : undefined,
    };
  });
}
