import { cn,  formatDateDistanceToNow } from "@/lib/utils";
import { memo } from "react";
import { VerificationBadge } from "./VerificationBadge";
import { UserCard } from "./UserCard";

function PostBodyHeader({
  author,
  username,
  time,
  verified,
  verifiedType,
  headerClassName,
  authorType,
}: {
  author: string;
  username: string;
  time: string;
  verified: boolean;
  verifiedType: "blue" | "gold" | "gray" | undefined;
  headerClassName?: string;
  authorType: "circle" | "user";
}) {
  return (
    <div
      className={cn("flex flex-col justify-center truncate", headerClassName)}
    >
      <div className="flex gap-1 items-center">
        {author && (
          <UserCard slug={username} authorType={authorType}>
            <span className="text-sm font-bold truncate hover:underline cursor-pointer underline-offset-2">
              {author}
            </span>
          </UserCard>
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
            &bull;{" "}{formatDateDistanceToNow(time)}
          </span>
        )}
      </div>
    </div>
  );
}

export default memo(PostBodyHeader);
