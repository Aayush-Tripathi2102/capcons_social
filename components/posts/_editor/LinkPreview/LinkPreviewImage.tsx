"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface LinkPreviewImageProps extends Omit<
  React.ComponentProps<typeof Image>,
  "src" | "alt"
> {
  src?: string | null;
  alt?: string;
  fallback?: React.ReactNode;
  containerClassName?: string;
}

export function LinkPreviewImage({
  src,
  alt = "",
  className,
  fallback,
  containerClassName,
  ...props
}: Omit<LinkPreviewImageProps, "src"> & { src?: string | null }) {
  const [hasError, setHasError] = React.useState(false);

  if (!src || hasError) {
    if (fallback) {
      return (
        <div
          className={cn(
            "flex items-center justify-center bg-zinc-200 dark:bg-zinc-800",
            containerClassName,
          )}
        >
          {fallback}
        </div>
      );
    }
    return null;
  }

  return (
    <div
      className={cn(
        "overflow-hidden bg-zinc-200 dark:bg-zinc-800",
        containerClassName,
      )}
    >
      <Image
        src={src}
        alt={alt}
        className={cn("w-full h-full object-cover", className)}
        onError={() => setHasError(true)}
        width={props.width ?? 100}
        height={props.height ?? 100}
        unoptimized
        {...props}
      />
    </div>
  );
}
