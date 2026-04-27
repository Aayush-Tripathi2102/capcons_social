"use client";

import React, { useMemo } from "react";
import {
  type ChatParticipant,
  type ChatThreadType,
} from "@/app/social/chat/_data/chatData";
import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import { useGetProfile } from "@/hooks/api";
import { useParams } from "next/navigation";
import { useGetProfileById } from "@/hooks/api/profile/queries";
import { ResolvedChatThread } from "./ResolvedChatThread";

export function ChatThread({
  threadType,
  userId,
  roomId,
  otherParticipantOverride,
  targetIdOverride,
  isRealtimeReady = false,
  realtimeError = null,
}: {
  threadType: ChatThreadType;
  userId?: string;
  roomId?: string | null;
  otherParticipantOverride?: ChatParticipant;
  targetIdOverride?: string;
  isRealtimeReady?: boolean;
  realtimeError?: string | null;
}) {
  const params = useParams<{ id: string }>();
  const threadId = typeof params?.id === "string" ? params.id : "";
  const recipientId = targetIdOverride || userId || threadId;
  const user = useGetProfile();
  const { data: targetProfileUI } = useGetProfileById(recipientId, {
    enabled: Boolean(recipientId) && threadType === "user",
  });
  const currentUser = useMemo<ChatParticipant | undefined>(() => {
    if (!user?.data) {
      return undefined;
    }

    return {
      id: user.data.id,
      name: user.data.name,
      handle: user.data.username,
      avatarUrl: user.data.profile_picture || "",
    };
  }, [user]);

  console.log("userId", userId);
  console.log("targetIdOverride", targetIdOverride);
  console.log("threadId", threadId);
  console.log("recipientId", recipientId);

  const otherParticipant = useMemo<ChatParticipant | undefined>(() => {
    if (otherParticipantOverride) {
      return otherParticipantOverride;
    }

    if (targetProfileUI) {
      return {
        id: targetProfileUI.id,
        name: targetProfileUI.name,
        handle: targetProfileUI.username,
        avatarUrl: targetProfileUI.profile_picture || "",
      };
    }

    if (threadType === "circle" && threadId) {
      return {
        id: threadId,
        name: "Circle",
        handle: "circle",
        avatarUrl: "",
      };
    }

    return undefined;
  }, [otherParticipantOverride, targetProfileUI, threadId, threadType]);

  if (!currentUser || !otherParticipant) {
    return (
      <div className="h-full w-full">
        <EmptyChatInbox type={threadType} mode="window" />
      </div>
    );
  }

  if (!roomId) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4">
        <span className="text-sm text-muted-foreground">Loading chat...</span>
      </div>
    );
  }

  return (
    <ResolvedChatThread
      key={roomId}
      currentUser={currentUser}
      otherParticipant={otherParticipant}
      threadType={threadType}
      roomId={roomId}
      otherPersonUserId={recipientId}
      isRealtimeReady={isRealtimeReady}
      realtimeError={realtimeError}
    />
  );
}
