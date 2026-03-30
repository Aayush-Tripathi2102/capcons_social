import { EnhancedImage } from "@/components/ehnanceImage";
import { cn } from "@/lib/utils";
import React from "react";

export default function PostAuthorAvtar({
  avatar,
  className,
}: {
  avatar: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-sm font-semibold text-background",
        className,
      )}
    >
      <EnhancedImage
        src={avatar?.trim() || ""}
        alt="pfp-image"
        fill
        className="object-cover"
      />
    </div>
  );
}
