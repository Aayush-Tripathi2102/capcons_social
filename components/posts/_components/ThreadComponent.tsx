import { MessageCircle, Repeat2, Heart } from "lucide-react";
import { ThreadItem } from "./type";
import { NestedMedia } from "../../common/NestedComponent";

export function ThreadComponent({ thread }: { thread: ThreadItem[] }) {
  return (
    <div className="mt-3 space-y-0">
      {thread.map((item, i) => (
        <div key={i} className="flex gap-2">
          {/* Thread line */}
          <div className="flex flex-col items-center">
            <div className="h-5 w-5 rounded-full bg-muted-foreground/30 shrink-0" />
            {i < thread.length - 1 && (
              <div className="w-0.5 flex-1 bg-border my-1" />
            )}
          </div>
          <div className="flex-1 pb-3">
            <p className="text-xs whitespace-pre-wrap">{item.content}</p>
            {item.media && (
              <NestedMedia media={item.media} mediaType={undefined} />
            )}
            <div className="flex gap-3 mt-1.5 text-muted-foreground">
              {item.replies && (
                <span className="text-xs flex items-center gap-1">
                  <MessageCircle className="h-3 w-3" /> {item.replies}
                </span>
              )}
              {item.retweets && (
                <span className="text-xs flex items-center gap-1">
                  <Repeat2 className="h-3 w-3" /> {item.retweets}
                </span>
              )}
              {item.likes && (
                <span className="text-xs flex items-center gap-1">
                  <Heart className="h-3 w-3" /> {item.likes}
                </span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
