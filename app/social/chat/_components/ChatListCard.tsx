import type { ChatThread } from "@/app/social/chat/_data/chatData";
import { EnhancedImage } from "@/components/ehnanceImage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn, formatDateDistanceToNow } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { differenceInDays } from "date-fns";
import { BellOff, Flag, MoreVerticalIcon, Pin, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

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

export function ChatListCard({ thread }: { thread: ChatThread }) {
  const typeMap = {
    user: "p",
    circle: "c",
  } as const;
  const recentDate = formatDateDistanceToNow(thread.updatedAt);
  const isRecent = differenceInDays(new Date(), new Date(thread.updatedAt)) < 3;
  const pathname = usePathname();
  const isActive = pathname === `/social/chat/${typeMap[thread.type]}/${thread.id}`;
  const isUnread = thread.unreadCount > 0;

  return (
    <Link href={`/social/chat/${typeMap[thread.type]}/${thread.id}`} className="block">
      <div className={chatListCardVariants({ active: isActive, unread: isUnread })}>
        <div className="relative h-fit w-fit shrink-0">
          <EnhancedImage
            alt={thread.title}
            src={thread.avatarUrl}
            className="size-11 rounded-full object-cover"
            width={44}
            height={44}
          />
          {isUnread ? (
            <Badge
              className="absolute -end-1 -bottom-1 rounded-full outline-2 outline-background outline-solid"
              size="sm"
            >
              {thread.unreadCount}
            </Badge>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-1 leading-none">
            <span
              className={cn(
                "truncate text-sm font-medium",
                isUnread && "text-foreground font-semibold",
              )}
            >
              {thread.title}
            </span>
            <span className="shrink-0 text-muted-foreground text-xs">&bull;</span>
            <span
              className={cn(
                "truncate text-xs text-primary",
                isUnread && "font-semibold",
              )}
            >
              @{thread.handle}
            </span>
            {isRecent ? (
              <>
                <span className="shrink-0 text-muted-foreground text-xs">&bull;</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {recentDate}
                </span>
              </>
            ) : null}
          </div>

          <span
            className={cn(
              "mt-1 line-clamp-2 text-xs text-muted-foreground",
              isUnread && "text-foreground font-medium",
            )}
          >
            {thread.preview}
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
            <MenuPopup align="end" className="mt-1 w-56 data-menu-item:cursor-pointer!">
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
