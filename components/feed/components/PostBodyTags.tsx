import { cn } from "@/lib/utils";
import Link from "next/link";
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
        <Link key={index} href={`/social/search?tag=${label}`}>
        <span
          className={cn(" text-xs text-primary cursor-pointer", labelClassName)}
        >
          #{label}
        </span>
        </Link>
      ))}
    </div>
  );
}

export default memo(PostBodyTags);
