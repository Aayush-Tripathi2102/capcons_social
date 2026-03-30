import React from "react";
import { PostData } from "../type";
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";
import { QuoteComponent } from "@/components/posts/_components/QuoteComponent";
import { NestedMedia } from "@/components/posts/_components/NestedComponent";

export default function PostBodyMedia({
  sensitiveRevealed,
  disableInteractions,
  setSensitiveRevealed,
  data,
}: {
  sensitiveRevealed: boolean;
  disableInteractions: boolean;
  setSensitiveRevealed: (value: boolean) => void;
  data: PostData;
}) {
  const {
    mediaType,
    media,
    sensitive,
    isPoll,
    isVoted,
    isRetweeted,
    voteOptionId,
  } = data ?? {};

  const options = media?.poll?.options;

  return (
    <>
      {sensitive && !sensitiveRevealed ? (
        <div
          className={cn(
            "mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-muted/40 py-10",
            disableInteractions && "cursor-default",
          )}
          onClick={
            disableInteractions ? undefined : () => setSensitiveRevealed(true)
          }
        >
          <AlertCircle className="h-6 w-6 text-muted-foreground" />
          <p className="text-xs font-medium text-muted-foreground">
            Sensitive content - tap to reveal
          </p>
        </div>
      ) : (
        <>
          {mediaType === "quote" && media?.originalPost && (
            <QuoteComponent original={media?.originalPost} />
          )}

          {!isRetweeted && mediaType !== "quote" && (
            <NestedMedia
              media={media ?? {}}
              mediaType={mediaType}
              postId={data?.id}
              isVoted={isPoll ? isVoted : false}
              votedOptionId={isPoll ? voteOptionId : null}
              options={isPoll ? options : undefined}
              totalVotes={isPoll ? media?.poll?.totalVotes : undefined}
            />
          )}
        </>
      )}
    </>
  );
}
