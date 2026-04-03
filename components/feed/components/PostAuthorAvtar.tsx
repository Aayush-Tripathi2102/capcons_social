import { EnhancedImage } from "@/components/ehnanceImage";
import { cn } from "@/lib/utils";
import { memo } from "react";
import { UserCard } from "./UserCard";
import { useIsMobile } from "@/hooks/use-mobile";
import { useRouter } from "next/navigation";

function PostAuthorAvtar({
  avatar,
  className,
  username,
  authorType = "user",
}: {
  avatar: string;
  className?: string;
  username: string;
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

     if (isMobile) {
       router.push(profileLink);
     }
  };

  const AvatarComponent = (
    <div onClick={handleClick} className="size-full">
      <EnhancedImage
        src={avatar?.trim() || ""}
        alt="pfp-image"
        fill
        className="object-cover"
    />
    </div>
  );
  return (
    <div
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-sm font-semibold text-background cursor-pointer",
        className,
      )}
    >
      {isMobile ? (
        AvatarComponent
      ) : (
        <UserCard slug={username || ""} authorType={authorType}>
          {AvatarComponent}
        </UserCard>
      )}
    </div>
  );
}

export default memo(PostAuthorAvtar);
