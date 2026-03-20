"use client";
import { cn, generateFallback } from "@/lib/utils";
import Image from "next/image";
import React, { useMemo, useState } from "react";

type ImageType = "thumbnail" | "profile" | "banner" | "product";

type EnhancedImageProps = React.ComponentProps<typeof Image> & {
  imageType?: ImageType;
  name?: string;
};

function isValidImageSrc(s: unknown): s is string {
  if (typeof s !== "string") return false;
  const trimmed = s.trim();
  return (
    trimmed.length > 1 &&
    (trimmed.startsWith("/") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("data:"))
  );
}

export function EnhancedImage({
  src,
  alt,
  imageType = "profile",
  name,
  className,
  ...props
}: EnhancedImageProps) {
  const fallbackSrc = generateFallback(
    name ?? imageType,
    imageType === "profile" ? "initials" : "identicon",
  );

  const [errorSrc, setErrorSrc] = useState<string | null>(null);

  // Derive the resolved src directly from props — no effect needed
  const resolvedSrc = useMemo(() => {
    if (isValidImageSrc(src)) return src;
    return fallbackSrc;
  }, [src, fallbackSrc]);

  // Reset error state when the source prop changes
  const imgSrc = errorSrc && errorSrc !== resolvedSrc ? resolvedSrc : (errorSrc ?? resolvedSrc);

  return (
    <Image
      {...props}
      key={resolvedSrc}
      src={imgSrc}
      alt={alt || imageType}
      className={cn("min-h-11 min-w-11", className)}
      loading="lazy"
      placeholder="blur"
      blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg=="
      onError={() => setErrorSrc(fallbackSrc)}
    />
  );
}
