import { EnhancedImage } from "@/components/ehnanceImage";
import { cn } from "@/lib/utils";
import { memo } from "react";
import { UserCard } from "./UserCard";

function PostAuthorAvtar({
  avatar,
  className,
  username,
  authorType="user",
}: {
  avatar: string;
  className?: string;
  username: string;
  authorType: "circle" | "user";
}) {
  return (
    <div
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-sm font-semibold text-background cursor-pointer",
        className,
      )}
    >
      <UserCard slug={username || ""} authorType={authorType}>
        <EnhancedImage
          src={avatar?.trim() || ""}
          alt="pfp-image"
          fill
          className="object-cover"
      />
      </UserCard>
    </div>
  );
}

export default memo(PostAuthorAvtar);
