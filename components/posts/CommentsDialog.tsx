import React from "react";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import { useGetPostById } from "@/hooks/api/feed/queries";
import Image from "next/image";
import { Card } from "../ui/card";
import { cn, formatDate } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { PostLinkPreview } from "./PostLinkPreview";
import { CapconsPost, VerifiedBadge } from "./CapconsPost";
import { NestedMedia } from "./_components/NestedComponent";
import { QuoteComponent } from "./_components/QuoteComponent";
import { RepostComponent } from "./_components/RepostComponent";
import { MinimalExample } from "./_editor/example";
import { useCreateComment } from "@/hooks/api";

interface CommentsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postId: string;
}

export default function CommentsDialog({
  open,
  onOpenChange,
  postId,
}: CommentsDialogProps) {
  console.log(postId);
  const { data: post } = useGetPostById({ id: postId, enabled: open });
  const { mutateAsync: createComment } = useCreateComment();
  console.log(post);

  const quotedPostContent = (
    <>
      <CapconsPost
        data={post}
        engagementButtons={{
          reply: false,
          repost: false,
          like: false,
          share: false,
          views: false,
          bookmark: false
        }}
        disableInteractions={true}
      />
    </>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={"overflow-y-auto"}>
        <MinimalExample
          showOptions={false}
          btnText="Comment"
          quotedPost={quotedPostContent}
          placeholder="Post your reply"
          onSubmit={(data) => {
            console.log(data);

            createComment({
              target_type: "post",
              target_id: postId,
              content: data.content ?? "",
            });

            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
