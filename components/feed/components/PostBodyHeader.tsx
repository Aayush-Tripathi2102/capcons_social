import { cn, formatDateDistanceToNow } from "@/lib/utils";
import { memo } from "react";
import { VerificationBadge } from "./VerificationBadge";
import { UserCard } from "./UserCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
  const isMobile = useIsMobile();
  const router = useRouter();

  const profileLink =
    authorType === "user"
      ? `/social/profile/${username}`
      : `/social/circle/${username}`;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    router.push(profileLink, {scroll: true});
  };

  const UserNameComponent = (
    <div
      onClick={handleClick}
      className="inline-flex w-fit! text-sm justify-start! text-left! p-0! mx-0! font-bold whitespace-nowrap cursor-pointer hover:underline"
    >
      {author}
    </div>
  );

  return (
    <div
      className={cn("flex flex-col gap-0 truncate", headerClassName)}
    >
      <div className="flex gap-1 items-center">
        {author && (
          <>
            {isMobile ? (
              <>{UserNameComponent}</>
            ) : (
              <UserCard slug={username} authorType={authorType}>
                {UserNameComponent}
              </UserCard>
            )}
          </>
        )}
        {verified && <VerificationBadge type={verifiedType} />}
      </div>

      <div className="flex gap-1 items-center">
        {username && (
          <Link
            href={profileLink}
            onClick={(event) => {
              event.stopPropagation();
            }}
            scroll
          >
            <div className="text-sm text-primary truncate hover:underline">
              @{username}
            </div>
          </Link>
        )}
        {time && (
          <span className="text-xs text-muted-foreground truncate shrink-0">
            &bull; {formatDateDistanceToNow(time)}
          </span>
        )}
      </div>
    </div>
  );
}

export default memo(PostBodyHeader);
