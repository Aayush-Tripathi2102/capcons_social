"use client";

import { cva } from "class-variance-authority";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { BlobShape } from "./BlobAvatar";
import { useState } from "react";
import { PhotoProvider, PhotoView } from "react-photo-view";
import { EnhancedImage } from "@/components/ehnanceImage";

const avatarSizeVariants = cva(
  "rounded-full ring-[0.25rem] ring-bg-primary relative shrink-0",
  {
    variants: {
      size: {
        xl: "w-[5rem] h-[5rem] sm:w-[6rem] sm:h-[6rem] md:w-[8rem] md:h-[8rem]",
        lg: "w-[2.5rem] h-[2.5rem] sm:w-[2.75rem] sm:h-[2.75rem] md:w-[3rem] md:h-[3rem]",
        md: "w-[2rem] h-[2rem] sm:w-[2.25rem] sm:h-[2.25rem] md:w-[2.5rem] md:h-[2.5rem]",
        sm: "w-[1.5rem] h-[1.5rem] sm:w-[1.75rem] sm:h-[1.75rem] md:w-[2rem] md:h-[2rem]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

interface ProfileAvatarProps {
  size?: "xl" | "lg" | "md" | "sm";
  className?: string;
}

export function ProfileAvatar({ size = "xl", className }: ProfileAvatarProps) {
  const { data: userData, isLoading } = useProfileContext();
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );

  const user = userData;

  if (isLoading) {
    return (
      <Skeleton
        className={cn(avatarSizeVariants({ size }), "ring-1! ring-border! rounded-full", className)}
      />
    );
  }

  return (
    <>
      {userData?.cover_url === "" || userData?.cover_url === null ? (
        <div
          className={cn(
            avatarSizeVariants({ size }),
            className,
            "border-none! ring-1! ring-border! z-10",
          )}
        >
          <Avatar className="w-full h-full cursor-pointer">
            <PhotoProvider className="cursor-pointer! [&_img]:rounded-full">
              <PhotoView key={user?.pfp_url} src={user?.pfp_url}>
                <AvatarImage
                  src={user?.pfp_url}
                  alt={`${user?.name}'s profile photo`}
                  className={cn(
                    "border-none!",
                    status !== "loaded" && "hidden",
                  )}
                  onLoad={() => setStatus("loaded")}
                  onError={() => setStatus("error")}
                />
              </PhotoView>
            </PhotoProvider>
            {status === "loading" && (
              <Skeleton className="size-40 rounded-full" />
            )}
            {status === "error" && (
              <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
                {user?.name?.[0]?.toUpperCase()}
              </AvatarFallback>
            )}
          </Avatar>
        </div>
      ) : (
        <BlobShape
          size={120}
          bumps={11}
          variance={3}
          className="z-10 dark:[&_path]:stroke-border [&_path]:stroke-white cursor-pointer"
          border
          borderWidth={2}
        >
          <PhotoProvider className="cursor-pointer! [&_img]:rounded-full">
            <PhotoView key={user?.pfp_url} src={user?.pfp_url}>
              <EnhancedImage
                alt={`${user?.name}'s profile photo`}
                src={user?.pfp_url}
                className="w-full h-full object-fill!"
                sizes="120px"
                width={300}
                height={300}
              />
            </PhotoView>
          </PhotoProvider>
        </BlobShape>
      )}
    </>
  );
}
