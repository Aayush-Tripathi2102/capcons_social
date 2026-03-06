"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface LinkPreviewRootProps extends React.HTMLAttributes<HTMLDivElement> {
  onDismiss?: () => void;
  className?: string;
}

export function LinkPreviewRoot({
  children,
  onDismiss,
  className,
  ...props
}: LinkPreviewRootProps) {
  return (
    <div className={cn("group relative", className)} {...props}>
      {onDismiss && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDismiss();
          }}
          className="absolute top-2 right-2 z-20 size-6 rounded-full flex items-center justify-center bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Remove preview"
        >
          <X className="size-3" />
        </button>
      )}
      {children}
    </div>
  );
}
