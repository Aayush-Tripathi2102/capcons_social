import { ArrowLeft } from "lucide-react";
import React from "react";

export default function BookmarksHeader() {
  return (
    <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="flex items-center justify-start border-t gap-4 h-15 px-4 py-3">
        <ArrowLeft className="size-5 cursor-pointer" />
        <h1 className="text-base font-medium">Bookmarks</h1>
      </div>
    </div>
  );
}
