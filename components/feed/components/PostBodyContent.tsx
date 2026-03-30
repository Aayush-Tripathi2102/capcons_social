import { cn } from "@/lib/utils";
import { memo } from "react";

function PostBodyContent({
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

export default memo(PostBodyContent);
