import { cn,  formatDateDistanceToNow } from "@/lib/utils";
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
    <div
      className={cn("flex flex-col justify-center truncate", headerClassName)}
    >
      <div className="flex gap-1 items-center">
        {author && (
          <span className="text-sm font-bold truncate hover:underline cursor-pointer underline-offset-2">
            {author}
          </span>
        )}
        {verified && <VerificationBadge type={verifiedType} />}
      </div>

      <div className="flex gap-1 items-center">
        {username && (
          <div className="text-xs text-muted-foreground truncate">
            @{username}
          </div>
        )}
        {time && (
          <span className="text-xs text-muted-foreground truncate shrink-0">
            · {formatDateDistanceToNow(time)}
          </span>
        )}
      </div>
    </div>
  );
}

export default memo(PostBodyHeader);
