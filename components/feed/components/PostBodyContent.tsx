import { cn } from "@/lib/utils";
import React from "react";

export default function PostBodyContent({
  content,
  contentClassName,
}: {
  content: string;
  contentClassName?: string;
}) {
  return (
    <p
      className={cn(
        "mt-1 text-xs sm:text-sm wrap-break-word",
        contentClassName,
      )}
    >
      {content}
    </p>
  );
}
