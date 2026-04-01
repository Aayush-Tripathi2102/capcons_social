import { XPostProps } from "./type";
import { Quote } from "lucide-react";
import { NestedMedia } from "../../common/NestedComponent";

export function QuoteComponent({
  original,
}: {
  original: NonNullable<XPostProps["data"]["media"]>["originalPost"];
}) {
  return (
    <div className="mt-3 rounded-2xl border border-border p-3 border-l-2 border-l-blue-400">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Quote className="h-3 w-3 text-blue-400 shrink-0" />
        {original?.author && (
          <span className="text-xs font-bold">{original.author}</span>
        )}
        {original?.username && (
          <span className="text-xs text-muted-foreground">
            @{original.username}
          </span>
        )}
      </div>
      {original?.content && (
        <p className="text-xs whitespace-pre-wrap text-muted-foreground">
          {original.content}
        </p>
      )}
      {original?.media && (
        <NestedMedia media={original.media} mediaType={original.mediaType} />
      )}
    </div>
  );
}
