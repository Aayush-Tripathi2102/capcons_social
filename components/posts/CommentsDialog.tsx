import React from "react";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import { useGetPostById } from "@/hooks/api/feed/queries";
import Image from "next/image";
import { Card } from "../ui/card";
import { cn, formatDate } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { PostLinkPreview } from "./PostLinkPreview";
import { VerifiedBadge } from "./CapconsPost";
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
  const { data: post } = useGetPostById(postId, { enabled: open });
  const { mutateAsync: createComment } = useCreateComment();

  const {
    author,
    username,
    avatar,
    content,
    time,
    likes,
    retweets,
    replies,
    views,
    verified,
    verifiedType = "blue",
    mediaType,
    media,
    pinned,
    promoted,
    sensitive,
    labels,
    replyTo,
    isPoll,
    isVoted,
    bookmarks,
    voteOptionId,
  } = post ?? {};

  const options = media?.poll?.options;

  const [sensitiveRevealed, setSensitiveRevealed] = React.useState(false);

  const quotedPostContent = (
      <div className="flex gap-3 p-3">
        {avatar && (
          <div className="h-5 w-5 rounded-full relative bg-foreground text-background flex items-center justify-center font-semibold text-xs shrink-0 rounded-full overflow-hidden mt-0.5">
            <Image src={avatar} alt="pfp-image" fill className="object-cover" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {/* Header row */}
          {(author || username || time) && (
            <div className="flex items-center gap-1 flex-wrap">
              {author && <span className="font-bold text-xs">{author}</span>}
              {verified && <VerifiedBadge type={verifiedType} />}
              {username && (
                <span className="text-muted-foreground text-xs">
                  @{username}
                </span>
              )}
              {time && (
                <span className="text-muted-foreground text-xs">· {formatDate(time)}</span>
              )}
            </div>
          )}
  
          {/* Reply-to context */}
          {replyTo && (
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Replying to <span className="text-blue-500">{replyTo}</span>
            </p>
          )}
  
          {/* Content */}
          {content && (
            <p className="text-xs mt-1 whitespace-pre-wrap">{content}</p>
          )}
  
          {/* Link Preview — only shown if no other rich media */}
          {!media && content && <PostLinkPreview content={content} />}
  
          {media && (
            <div className="mt-2">
              {sensitive && !sensitiveRevealed ? (
                <div
                  className="rounded-2xl border border-border bg-muted/40 flex flex-col items-center justify-center gap-2 py-6 cursor-pointer"
                  onClick={() => setSensitiveRevealed(true)}
                >
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <p className="text-[10px] text-muted-foreground font-medium">
                    Sensitive content — tap to reveal
                  </p>
                </div>
              ) : (
                <>
                  {mediaType === "repost" && media.originalPost && (
                    <RepostComponent resharePid={post?.resharePid ?? ""} />
                  )}
                  {mediaType === "quote" && media.originalPost && (
                    <QuoteComponent original={media.originalPost} />
                  )}
  
                  {mediaType !== "repost" && mediaType !== "quote" && (
                    <NestedMedia
                      media={media}
                      mediaType={mediaType}
                      postId={post?.id}
                      isVoted={isPoll ? isVoted : false}
                      votedOptionId={isPoll ? voteOptionId : null}
                      options={isPoll ? options : undefined}
                      totalVotes={isPoll ? media.poll?.totalVotes : undefined}
                    />
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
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
