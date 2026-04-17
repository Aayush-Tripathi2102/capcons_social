import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatDateDistanceToNow } from "@/lib/utils";
import { BellOff, Flag, MoreVerticalIcon, Pin, Trash2 } from "lucide-react";
import React from "react";

import { differenceInDays } from "date-fns";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { EnhancedImage } from "@/components/ehnanceImage";

export function ChatListCard({
  isRead,
  date,
  id,
  type,
}: {
  isRead: boolean;
  date: string;
  id: number;
  type: "user" | "circle";
}) {
  const typeMap = {
    user: "p",
    circle: "c",
  };
  const recentDate = formatDateDistanceToNow(date);
  const isRecent = differenceInDays(new Date(), new Date(date)) < 3;
  const pathname = usePathname();
  const isActive = pathname === `/social/chat/${typeMap[type]}/${id}`;

  return (
    <Link href={`/social/chat/${typeMap[type]}/${id}`} className="block">
      <div
        className={cn(
          "flex gap-3 items-center py-1 cursor-pointer",
          isActive && "bg-amber",
        )}
      >
        <div className="w-fit h-fit relative">
          <Avatar className={"size-10"}>
            <EnhancedImage
              alt="User"
              src="https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
              className={"size-10!"}
              width={40}
              height={40}
            />
            {/* <AvatarFallback className="size-10! bg-amber-200!">LT</AvatarFallback> */}
          </Avatar>
          {isRead && (
            <Badge
              className="absolute -end-1 -bottom-1 rounded-full outline-2 outline-background outline-solid"
              size="sm"
            >
              6
            </Badge>
          )}
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <div className="gap-1 leading-none flex items-center w-full min-w-0">
            <span
              className={cn(
                "text-sm font-medium select-none cursor-pointer shrink-0",
                isRead && "text-foreground font-semibold",
              )}
            >
              Vipin Bhati
            </span>
            <span className="text-muted-foreground text-xs shrink-0">
              &bull;
            </span>
            <span
              className={cn(
                "text-primary text-xs font-medium select-none cursor-pointer truncate",
                isRead && "font-semibold",
              )}
            >
              @Redhair
            </span>
            {isRecent && isRead && (
              <>
                <span className="text-muted-foreground text-xs shrink-0">
                  &bull;
                </span>
                <span className="font-medium text-xs shrink-0">
                  {recentDate}
                </span>
              </>
            )}
          </div>
          <span
            className={cn(
              "text-xs text-muted-foreground line-clamp-2 mt-1",
              isRead && "text-foreground font-semibold",
            )}
          >
            Hey! Did you finish the Hi-FI wireframes for flora app design? Hey!
            Did you finish the Hi-FI wireframes for flora app design? Hey! Did
            you finish the Hi-FI wireframes for flora app design?
          </span>
        </div>
        <div
          className="self-start ml-auto pl-4 shrink-0"
          onClick={(e) => e.preventDefault()}
        >
          <Menu>
            <MenuTrigger
              render={
                <Button
                  size={"icon-xs"}
                  variant={"ghost"}
                  className="justify-center hover:bg-transparent!"
                />
              }
            >
              <MoreVerticalIcon className="size-4" />
            </MenuTrigger>
            <MenuPopup align="end" className="w-56 mt-1 data-menu-item:cursor-pointer! ">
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
