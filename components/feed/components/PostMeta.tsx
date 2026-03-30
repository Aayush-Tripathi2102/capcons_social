import { Repeat2 } from "lucide-react";
import React from "react";

export default function PostMeta({
  pinned=false,
  promoted=false,
  isRetweeted=false,
  author,
  showMeta=true
}: {
  pinned?: boolean;
  promoted?: boolean;
  isRetweeted?: boolean;
  author: string;
  showMeta?: boolean;
}) {
  return (
    <>
      {showMeta && pinned && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          📌 Pinned post
        </p>
      )}
      {showMeta && promoted && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          ✦ Promoted
        </p>
      )}
      {showMeta && isRetweeted && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          <Repeat2 className="h-3 w-3" /> {author} reposted
        </p>
      )}
    </>
  );
}
