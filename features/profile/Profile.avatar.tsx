"use client";

import { Check } from "lucide-react";
import { cva } from "class-variance-authority";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";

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
  const { user, isLoading } = useProfileContext();

  if (isLoading) {
    return (
      <Skeleton
        className={cn(avatarSizeVariants({ size }), "rounded-full", className)}
      />
    );
  }

  return (
    <div className={cn(avatarSizeVariants({ size }), className)}>
      <Avatar className="w-full h-full">
        <AvatarImage
          src={user?.avatarUrl}
          alt={`${user?.displayName}'s profile photo`}
        />
        <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary">
          {user?.displayName?.[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>

      {user?.isVerified && (
        <Badge
          className={cn(
            "absolute bottom-0 right-0 w-[1.125rem] h-[1.125rem] p-0 flex items-center",
            "justify-center rounded-full border-[0.125rem] border-bg-primary",
            user.verifiedType === "gold"
              ? "bg-verified-gold"
              : "bg-verified-blue",
          )}
          aria-label={`Verified ${user.verifiedType}`}
        >
          <Check className="w-[0.625rem] h-[0.625rem] text-white" />
        </Badge>
      )}
    </div>
  );
}
