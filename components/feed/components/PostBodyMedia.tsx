import { cn } from "@/lib/utils";
import { memo } from "react";
import { PostData } from "../type";
import { AlertCircle } from "lucide-react";
import { QuoteComponent } from "@/components/posts/_components/QuoteComponent";
import { NestedMedia } from "@/components/common/NestedComponent";

function PostBodyMedia({
  sensitiveRevealed,
  disableInteractions,
  setSensitiveRevealed,
  data,
  sensitiveClassName,
}: {
  sensitiveRevealed: boolean;
  disableInteractions: boolean;
  setSensitiveRevealed: (value: boolean) => void;
  data: PostData;
  sensitiveClassName?: string;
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
  const isWidthFull = mediaType === "image" || mediaType === "video";

  return (
    <>
      {sensitive && !sensitiveRevealed ? (
        <div
          role="button"
          aria-disabled={disableInteractions}
          tabIndex={disableInteractions ? -1 : 0}
          className={cn(
            "mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-muted/40 py-10",
            disableInteractions && "cursor-default",
            sensitiveClassName,
          )}
          onClick={
            disableInteractions ? undefined : (e) => {
               e.stopPropagation();
               setSensitiveRevealed(true);
            }
          }
          onKeyDown={
            disableInteractions
              ? undefined
              : (event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  event.stopPropagation();
                  setSensitiveRevealed(true);
                }
          }
        >
          <AlertCircle className="h-6 w-6 text-muted-foreground" />
          <p className="text-xs font-medium text-muted-foreground">
            Sensitive content - tap to reveal
          </p>
        </div>
      ) : (
        <div
          className={cn(
            "max-w-full",
            media?.videos?.length && "w-full min-w-full",
            isWidthFull && "w-fit max-w-full",
          )}
        >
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
        </div>
      )}
    </>
  );
}

export default memo(PostBodyMedia);
