import { cn, formatDateDistanceToNow } from "@/lib/utils";
import { memo } from "react";
import { VerificationBadge } from "./VerificationBadge";
import { UserCard } from "./UserCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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

    router.push(profileLink);
  };

  const UserNameComponent = (
    <Button
      variant={"link"}
      onClick={handleClick}
      className="inline-flex w-fit! text-sm justify-start! text-left! p-0! mx-0! font-bold whitespace-nowrap"
    >
      {author}
    </Button>
  );

  return (
    <div
      className={cn("flex flex-col justify-center truncate", headerClassName)}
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
          <Link href={profileLink}>
            <div className="text-xs text-primary truncate hover:underline">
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
