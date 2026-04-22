"use client";

import { X, Play, FileVideo, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MediaAttachment } from "./types";
import Image from "next/image";

interface MediaGridProps {
  media: MediaAttachment[];
  onRemove?: (id: string) => void;
}

export function MediaGrid({ media, onRemove }: MediaGridProps) {
  if (media.length === 0) return null;

  return (
    <div
      className={cn(
        "grid gap-2 rounded-xl overflow-hidden",
        media.length === 1 && "grid-cols-1",
        media.length === 2 && "grid-cols-2",
        media.length === 3 && "grid-cols-2",
        media.length === 4 && "grid-cols-2",
      )}
    >
      {media.map((item, index) => (
        <MediaItem
          key={item.id}
          attachment={item}
          onRemove={onRemove}
          isLarge={media.length === 3 && index === 0}
          className={cn(media.length === 3 && index === 0 && "row-span-2")}
        />
      ))}
    </div>
  );
}

interface MediaItemProps {
  attachment: MediaAttachment;
  onRemove?: (id: string) => void;
  isLarge?: boolean;
  className?: string;
}

function MediaItem({ attachment, onRemove, className }: MediaItemProps) {
  return (
    <div
      className={cn(
        "relative group rounded-lg overflow-hidden w-fit dark:bg-zinc-900 flex items-start justify-center",
        className,
      )}
    >
      {attachment.type === "video" ? (
        <div className="relative w-full flex items-center justify-center">
          <video
            src={attachment.previewUrl}
            className="w-full h-auto max-h-150 object-contain"
            muted
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="size-10 rounded-full bg-white/90 flex items-center justify-center shadow-md">
              <Play
                className="size-5 text-zinc-900 ml-0.5"
                fill="currentColor"
              />
            </div>
          </div>
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 rounded px-1.5 py-0.5">
            <FileVideo className="size-3 text-white" />
            <span className="text-[0.625rem] text-white font-medium truncate max-w-20">
              {attachment.name}
            </span>
          </div>
        </div>
      ) : (
        <Image
          src={attachment.previewUrl}
          alt={attachment.name}
          width={0}
          height={0}
          sizes="100vw"
          className="w-full h-auto max-h-150 object-contain"
        />
      )}

      {attachment.type === "gif" && (
        <div className="absolute top-2 left-2 bg-black/70 rounded px-1.5 py-0.5 z-10">
          <span className="text-[0.625rem] text-white font-bold tracking-wide">
            GIF
          </span>
        </div>
      )}

      {attachment.isUploading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[2px]">
          <Loader2 className="size-6 text-white animate-spin mb-2" />
          <span className="text-white text-xs font-medium">Uploading...</span>
        </div>
      )}

      {onRemove ? (
        <button
          onClick={() => onRemove(attachment.id)}
          className={cn(
            "absolute top-1.5 right-1.5 size-6 rounded-full z-10",
            "bg-black/70 hover:bg-black/90 text-white",
            "flex items-center justify-center transition-all",
            "opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100",
            "focus:opacity-100",
          )}
          aria-label={`Remove ${attachment.name}`}
        >
          <X className="size-3" />
        </button>
      ) : null}
    </div>
  );
}
