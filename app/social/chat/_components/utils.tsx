import { cva } from "class-variance-authority";
import React from "react";
import type { ChatMessage } from "@/app/social/chat/_data/chatData";
import { useQuery } from "@tanstack/react-query";
import type { MediaLink } from "@/components/posts/_components/type";
import { AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ChatBubbleClusterPosition = "single" | "top" | "middle" | "bottom";

export const chatBubbleAvatarVariants = cva(
  "flex items-center gap-2 shrink-0 select-none",
  {
    variants: {
      side: {
        me: "order-last ml-2",
        other: "order-first mr-2",
      },
    },
  },
);

export const chatBubbleRowVariants = cva("flex w-full", {
  variants: {
    side: {
      me: "justify-end",
      other: "justify-start",
    },
  },
});

export const chatBubbleColumnVariants = cva("flex min-w-0 flex-col gap-1", {
  variants: {
    side: {
      me: "ml-auto max-w-[min(50%,42rem)] items-end",
      other: "mr-auto max-w-[min(50%,42rem)] items-start",
    },
  },
});

export const chatBubbleShellVariants = cva(
  "group/chat-bubble relative flex min-w-0 max-w-full",
  {
    variants: {
      side: {
        me: "justify-end",
        other: "justify-start",
      },
      cluster: {
        single: "items-end",
        top: "items-end",
        middle: "items-start",
        bottom: "items-start",
      },
    },
    defaultVariants: {
      cluster: "single",
    },
  },
);

export const chatBubbleContentVariants = cva(
  "flex min-w-0 max-w-full flex-col",
  {
    variants: {
      side: {
        me: "items-end",
        other: "items-start",
      },
    },
  },
);

export const chatBubbleActionVariants = cva(
  "absolute bottom-1 opacity-0 transition-opacity group-hover/chat-bubble:opacity-100",
  {
    variants: {
      side: {
        me: "-left-9",
        other: "-right-9",
      },
    },
  },
);

export const chatBubbleSurfaceVariants = cva(
  "inline-block min-w-0 max-w-full overflow-hidden rounded-[1.45rem] px-4 py-2.5 shadow-xs transition-colors break-words [overflow-wrap:break-word] [word-break:normal]",
  {
    defaultVariants: {
      deleted: false,
    },
    variants: {
      cluster: {
        single: "",
        top: "",
        middle: "",
        bottom: "",
      },
      deleted: {
        false: "",
        true: "bg-muted text-muted-foreground",
      },
      side: {
        me: "bg-secondary text-secondary-foreground",
        other: "bg-secondary text-secondary-foreground",
      },
    },
    compoundVariants: [
      { side: "me", cluster: "single", className: "rounded-br-none" },
      { side: "me", cluster: "top", className: "rounded-br-none" },
      { side: "me", cluster: "middle", className: "rounded-tr-none" },
      { side: "me", cluster: "bottom", className: "rounded-tr-none" },
      { side: "other", cluster: "top", className: "rounded-bl-none" },
      { side: "other", cluster: "single", className: "rounded-bl-none" },
      { side: "other", cluster: "middle", className: "rounded-tl-none" },
      { side: "other", cluster: "bottom", className: "rounded-tl-none" },
      {
        deleted: true,
        side: "me",
        className: "bg-muted text-muted-foreground",
      },
      {
        deleted: true,
        side: "other",
        className: "bg-muted text-muted-foreground",
      },
    ],
  },
);

export const chatReplyPreviewVariants = cva(
  "mb-2 max-w-full rounded-2xl px-3 py-2 text-left break-words [overflow-wrap:break-word] [word-break:normal]",
  {
    variants: {
      side: {
        me: "text-white border border-white/30!",
        other: "bg-foreground/6 text-foreground/80",
      },
    },
  },
);

export const urlMatcher = /(https?:\/\/[^\s]+)/g;
export const singleUrlMatcher = /^https?:\/\/[^\s]+$/;

export function renderLinkedMessageText(
  text: string,
  isItMe: boolean,
): React.ReactNode[] {
  return text.split(urlMatcher).map((chunk, index) => {
    if (!chunk) {
      return null;
    }

    if (!singleUrlMatcher.test(chunk)) {
      return <React.Fragment key={`${chunk}-${index}`}>{chunk}</React.Fragment>;
    }

    return (
      <a
        key={`${chunk}-${index}`}
        href={chunk}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "font-medium underline decoration-current/45 underline-offset-3 break-all. text-[#0645AD]",
        )}
      >
        {chunk}
      </a>
    );
  });
}

export function getReplyPreviewText(message?: ChatMessage) {
  if (!message) {
    return "Original message unavailable";
  }

  if (message.deletedForEveryone) {
    return "This message was deleted";
  }

  return message.content.replace(/\s+/g, " ").trim() || "Message";
}

export function getDeliveryLabel(status: ChatMessage["status"]) {
  switch (status) {
    case "sending":
      return <Loader2 className="size-3 animate-spin" />;
    case "failed":
      return <AlertCircle className="size-3.5 text-destructive" />;
    case "sent":
    case "delivered":
    case "read":
      return null;
    default:
      return null;
  }
}

export function useLinkMetadata(linkPreview: MediaLink) {
  const { url, title, description, thumbnail, domain } = linkPreview;

  return useQuery({
    queryKey: ["metadata", url],
    queryFn: async () => {
      if (!url) return linkPreview;

      const res = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
      if (!res.ok) throw new Error("Fetch failed");
      const data = await res.json();

      if (data && !data.error) {
        return {
          url: data.url || url,
          title: data.title || title,
          description: data.description || description,
          thumbnail: data.image || thumbnail,
          domain: data.siteName || domain,
        };
      }
      return { url, title, description, thumbnail, domain };
    },
    enabled: !!url,
    staleTime: 1000 * 60 * 60,
  });
}
