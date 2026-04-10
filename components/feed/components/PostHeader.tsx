import { cn } from "@/lib/utils";
import PostAuthorAvtar from "./PostAuthorAvtar";
import PostBodyHeader from "./PostBodyHeader";
import {
  CapconsPostResolvedSections,
  CapconsPostSlotClassNames,
  PostData,
} from "../type";
import { memo } from "react";

interface PostHeaderProps {
  type: "post" | "repost";
  sections: CapconsPostResolvedSections;
  slotClassNames?: CapconsPostSlotClassNames;
  data: PostData;
  children: React.ReactNode;
}

function PostHeader({
  type,
  sections,
  slotClassNames,
  data,
  children,
}: PostHeaderProps) {
  const { author, username, time, verified, verifiedType, avatar, authorType } =
    data ?? {};

  if (type === "repost") {
    return (
      <div className="flex gap-3">
        <div className={cn("min-w-0 flex-1", slotClassNames?.body)}>
          {sections.header && (author || username || time) && (
            <div
              className={cn(
                "mb-2 flex items-center gap-2",
                slotClassNames?.repostHeader,
              )}
            >
              {sections.avatar && (
                <PostAuthorAvtar
                  avatar={avatar || ""}
                  className={slotClassNames?.avatar}
                  username={username || ""}
                  authorType={authorType || "user"}
                />
              )}
              <PostBodyHeader
                author={author || ""}
                username={username || ""}
                time={time || ""}
                verified={verified || false}
                verifiedType={verifiedType || "blue"}
                headerClassName={slotClassNames?.header}
                authorType={authorType || "user"}
              />
            </div>
          )}
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      {sections.avatar && (
        <PostAuthorAvtar
          avatar={avatar || ""}
          className={slotClassNames?.avatar}
          username={username || ""}
          authorType={authorType || "user"}
        />
      )}

      <div
        className={cn("min-w-0 flex-1", slotClassNames?.body)}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        {sections.header && (author || username || time) && (
          <PostBodyHeader
            author={author || ""}
            username={username || ""}
            time={time || ""}
            verified={verified || false}
            verifiedType={verifiedType || "blue"}
            headerClassName={slotClassNames?.header}
            authorType={authorType || "user"}
          />
        )}
        {children}
      </div>
    </div>
  );
}

export default memo(PostHeader);
