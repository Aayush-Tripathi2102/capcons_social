import { cn } from "@/lib/utils";
import { Repeat2 } from "lucide-react";
import { memo, type ReactNode } from "react";

function PostMeta({
  pinned = false,
  promoted = false,
  isRetweeted = false,
  author,
  showMeta = true,
  className,
}: {
  pinned?: boolean;
  promoted?: boolean;
  isRetweeted?: boolean;
  author: string;
  showMeta?: boolean;
  className?: string;
}) {
  if (!showMeta) return null;

  const items = [
    pinned
      ? {
          key: "pinned",
          content: <>📌 Pinned post</>,
        }
      : null,
    promoted
      ? {
          key: "promoted",
          content: <>✦ Promoted</>,
        }
      : null,
    isRetweeted
      ? {
          key: "retweeted",
          content: (
            <>
              <Repeat2 className="h-3 w-3" /> {author} reposted
            </>
          ),
        }
      : null,
  ].filter(Boolean) as Array<{ key: string; content: ReactNode }>;

  return (
    <>
      {items.map((item) => (
        <p
          key={item.key}
          className={cn(
            "mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground",
            className,
          )}
        >
          {item.content}
        </p>
      ))}
    </>
  );
}

export default memo(PostMeta);
