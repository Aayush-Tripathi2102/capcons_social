import { cn } from "@/lib/utils";
import { memo } from "react";

function PostBodyTags({
  labels,
  className,
  labelClassName,
}: {
  labels: string[];
  className?: string;
  labelClassName?: string;
}) {
  return (
    <div className={cn("mt-1 flex flex-wrap gap-2", className)}>
      {labels.map((label,index) => (
        <span
          key={index}
          className={cn(" text-xs text-primary cursor-pointer", labelClassName)}
        >
          {label}
        </span>
      ))}
    </div>
  );
}

export default memo(PostBodyTags);
