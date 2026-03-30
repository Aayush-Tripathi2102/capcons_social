import { cn } from "@/lib/utils";
import { memo } from "react";

function PostReplyContext({
  replyTo,
  className,
}: {
  replyTo: string;
  className?: string;
}) {
  return (
    <p className={cn("mt-0.5 text-xs text-muted-foreground", className)}>
      Replying to <span className="hover:text-primary/50">{replyTo}</span>
    </p>
  );
}

export default memo(PostReplyContext);
