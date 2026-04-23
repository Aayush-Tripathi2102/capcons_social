import { EnhancedImage } from "@/components/ehnanceImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { TChatListData } from "@/hooks/api/chat";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { BellOff, Flag, MoreVerticalIcon, Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { memo } from "react";
import { getChatListHref } from "./hooks/useRealtimeChatList";

const chatListCardVariants = cva(
  "flex items-center gap-3 rounded-xl px-2 py-2 transition-colors",
  {
    variants: {
      active: {
        true: "bg-accent/70",
        false: "hover:bg-accent/40",
      },
      unread: {
        true: "",
        false: "",
      },
    },
  },
);

function ChatListCardComp({ thread }: { thread: TChatListData }) {
  const pathname = usePathname();
  const href = getChatListHref(thread);
  const isActive = pathname === href;
  const isUnread = thread.unread_count > 0;

  let previewText = thread.latest_message;
  if (thread.has_delete) {
    previewText = "This message was deleted";
  } else if (thread.has_media && !thread.latest_message) {
    previewText = "Media Attached";
  }

  return (
    <Link href={href} className="block">
      <div
        className={chatListCardVariants({ active: isActive, unread: isUnread })}
      >
        <div className="relative h-fit w-fit shrink-0">
          <EnhancedImage
            alt={thread.author_name}
            src={thread.author_pfp || ""}
            className="size-11 rounded-full object-cover"
            width={44}
            height={44}
          />
          {isUnread ? (
            <Badge
              className="absolute -end-1 -bottom-1 rounded-full outline-2 outline-background outline-solid"
              size="sm"
            >
              {thread.unread_count}
            </Badge>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-col min-w-0 items-start gap-0 leading-none">
            <div
              className={cn(
                "truncate text-sm font-medium",
                isUnread && "text-foreground font-semibold",
              )}
            >
              {thread.author_name}
            </div>
            {/* <span className="shrink-0 text-muted-foreground text-xs">&bull;</span> */}
            <span
              className={cn(
                "truncate text-xs text-primary",
                isUnread && "font-semibold",
              )}
            >
              @{thread.type}
            </span>
            {/* {isRecent ? (
              <>
                <span className="shrink-0 text-muted-foreground text-xs">&bull;</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {recentDate}
                </span>
              </>
            ) : null} */}
          </div>

          <span
            className={cn(
              "mt-1 line-clamp-2 text-xs text-muted-foreground",
              isUnread && "text-foreground font-medium",
            )}
          >
            {previewText}
          </span>
        </div>

        <div
          className="ml-auto shrink-0 self-start pl-2"
          onClick={(event) => event.preventDefault()}
        >
          <Menu>
            <MenuTrigger
              render={
                <Button
                  size="icon-xs"
                  variant="ghost"
                  className="justify-center hover:bg-transparent!"
                />
              }
            >
              <MoreVerticalIcon className="size-4" />
            </MenuTrigger>
            <MenuPopup
              align="end"
              className="mt-1 w-56 data-menu-item:cursor-pointer!"
            >
              <MenuItem>
                <Flag />
                Report conversation
              </MenuItem>
              <MenuItem variant="destructive">
                <Trash2 />
                Delete conversation
              </MenuItem>
              <MenuItem>
                <Pin />
                Pin conversation
              </MenuItem>
              <MenuItem>
                <BellOff />
                Mute conversation
              </MenuItem>
            </MenuPopup>
          </Menu>
        </div>
      </div>
    </Link>
  );
}

export const ChatListCard = memo(ChatListCardComp);
