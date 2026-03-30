import { cn, formatDate } from "@/lib/utils";
import { memo } from "react";
import { VerificationBadge } from "./VerificationBadge";

function PostBodyHeader({
  author,
  username,
  time,
  verified,
  verifiedType,
  headerClassName,
}: {
  author: string;
  username: string;
  time: string;
  verified: boolean;
  verifiedType: "blue" | "gold" | "gray" | undefined;
  headerClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 truncate", headerClassName)}>
      {author && <span className="text-sm font-bold truncate">{author}</span>}
      {verified && <VerificationBadge type={verifiedType} />}
      {username && (
        <span className="text-xs sm:text-sm text-muted-foreground truncate">
          @{username}
        </span>
      )}
      {time && (
        <span className="text-xs sm:text-sm text-muted-foreground truncate shrink-0">
          · {formatDate(time, false, true)}
        </span>
      )}
    </div>
  );
}

export default memo(PostBodyHeader);
