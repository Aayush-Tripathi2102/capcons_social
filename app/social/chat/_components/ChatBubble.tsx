import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { MoreVerticalIcon, Flag, Trash2, Pin, BellOff } from "lucide-react";
import React from "react";

export function ChatBubble({
  message,
  isFirstMessageInAWhile,
  date,
}: {
  message: string;
  isFirstMessageInAWhile: boolean;
  date: string;
}) {
  const isMe = false;
  return (
    <div className={cn("flex flex-col items-start", isMe && "items-end")}>
      <div className={cn("flex items-center gap-1 group", isMe && "flex-row-reverse")}>
        <div
          className={cn(
            "bg-primary text-white rounded-full px-4 py-2 cursor-pointer",
            isMe && "bg-primary text-white",
            !isMe && "bg-secondary text-foreground",
            isFirstMessageInAWhile && isMe && "rounded-br-none!",
            !isFirstMessageInAWhile && isMe && "rounded-tr-none!",
            isFirstMessageInAWhile && !isMe && "rounded-bl-none!",
            !isFirstMessageInAWhile && !isMe && "rounded-tl-none!",
          )}
        >
          {message}
        </div>
        <Menu>
          <MenuTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                className="justify-center rounded-full! opacity-0 group-hover:opacity-100!"
              />
            }
          >
            <MoreVerticalIcon className="size-4" />
          </MenuTrigger>
          <MenuPopup
            align="end"
            className="w-56 mt-1 data-menu-item:cursor-pointer! "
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
  );
}
