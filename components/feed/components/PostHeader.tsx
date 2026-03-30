import { EnhancedImage } from "@/components/ehnanceImage";
import React from "react";

export default function PostHeader({ avatar }: { avatar: string }) {
  return (
    <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-sm font-semibold text-background">
      <EnhancedImage
        src={avatar?.trim() || ""}
        alt="pfp-image"
        fill
        className="object-cover"
      />
    </div>
  );
}
