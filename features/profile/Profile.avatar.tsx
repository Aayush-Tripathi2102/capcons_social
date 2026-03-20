"use client";

import { Check } from "lucide-react";
import { cva } from "class-variance-authority";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { VerifiedBadge } from "@/components/posts/CapconsPost";

const avatarSizeVariants = cva(
  "rounded-full ring-[0.25rem] ring-bg-primary relative shrink-0",
  {
    variants: {
      size: {
        xl: "w-[8rem]   h-[8rem]", // 128px
        lg: "w-[3rem]   h-[3rem]", // 48px
        md: "w-[2.5rem] h-[2.5rem]", // 40px
        sm: "w-[2rem]   h-[2rem]", // 32px
      },
    },
    defaultVariants: { size: "md" },
  },
);

interface ProfileAvatarProps {
  size?: "xl" | "lg" | "md" | "sm";
  className?: string;
}

export function ProfileAvatar({ size = "md", className }: ProfileAvatarProps) {
  const { user:userData, isLoading } = useProfileContext();
  const user = userData?.data;

  if (isLoading) {
    return (
      <Skeleton
        className={cn(avatarSizeVariants({ size }), "rounded-full", className)}
      />
    );
  }

  return (
    <div
      className={cn(
        avatarSizeVariants({ size }),
        className,
        "border-none! ring-1! z-10",
      )}
    >
      <Avatar className="w-full h-full">
        <AvatarImage
          src={user?.pfp_url}
          alt={`${user?.name}'s profile photo`}
          className={"border-none!"}
        />
        <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
          {user?.name?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}
