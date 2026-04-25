"use client";

import { useEffect, useRef } from "react";

import type { ChatAttachment } from "@/app/social/chat/_data/chatData";

export function AttachmentCleanupBridge({
  attachments,
  revokeAttachmentPreview,
}: {
  attachments: ChatAttachment[];
  revokeAttachmentPreview: (attachment: ChatAttachment) => void;
}) {
  const latestAttachmentsRef = useRef(attachments);

  useEffect(() => {
    latestAttachmentsRef.current = attachments;
  }, [attachments]);

  useEffect(() => {
    return () => {
      latestAttachmentsRef.current.forEach(revokeAttachmentPreview);
    };
  }, [revokeAttachmentPreview]);

  return null;
}
