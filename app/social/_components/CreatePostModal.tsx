"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Editor } from "@/components/posts/_editor/editor";
import { useCreatePost, useGetProfile } from "@/hooks/api";
import { PostCreatorSubmitData } from "@/components/posts/_editor/types";
import { TCreatePostDTO } from "@/hooks/api/feed/types";

export function CreatePostModal({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const { data: profile } = useGetProfile();
  const { mutateAsync: createPost } = useCreatePost();

  const handleSubmit = async (data: PostCreatorSubmitData) => {
    if (!profile?.id) return;

    const payload: TCreatePostDTO = {
      author_id: profile.id,
      author_type: "user",
      content: data.content,
      tags: data.hashtags,
      links: data.media.map((m) => m.url),
      media: data.media.map((m) => ({
        key: m.id,
        url: m.url,
        name: m.name,
        size: m.size || 0,
        type: m.type,
        path: m.url,
      })),
      is_poll: !!data.poll,
      poll: data.poll
        ? {
            question: data.content, 
            options: data.poll.options.map((o) => ({
              id: o.id,
              text: o.text,
              votes: 0,
            })),
            expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            is_active: true,
          }
        : undefined,
    };

    try {
      await createPost(payload);
      onClose();
    } catch (error) {
      console.error("Failed to create post:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      {children}
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden bg-background border-none shadow-2xl pb-20">
        <DialogHeader className="p-4 border-b border-border">
          <DialogTitle className="text-lg font-bold">Create Post</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <Editor
            onSubmit={handleSubmit}
            className="border-none shadow-none p-0"
            placeholder="What's on your mind?"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
