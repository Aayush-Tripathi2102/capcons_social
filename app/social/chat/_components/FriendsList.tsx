import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { MessagesSquare } from "lucide-react";
import React from "react";
import {  useGetFriendListTransformed } from "@/hooks/api";
import dynamic from "next/dynamic";
import ChatListSkeleton from "../_skeletons/ChatListSkeleton";
import { Button } from "@/components/ui/button";

const FriendCard = dynamic(() => import("@/app/social/chat/_components/FriendCard").then(module => module.FriendCard), {
  loading: () => <ChatListSkeleton />,
});

export default function FriendsList({
  toggleFriendList,
}: {
  toggleFriendList: () => void;
}) {
  const { data: friendList } = useGetFriendListTransformed({ isSelf: true });

  console.log(friendList);
  return (
    <div className="pt-4 px-2.5 flex flex-col h-full gap-4">
      <div className="flex items-center justify-between shrink-0">
        <span className="text-sm font-medium">Friends</span>
        <Button variant="ghost" size={"icon-sm"} onClick={toggleFriendList}>
          <MessagesSquare />
        </Button>
      </div>
      <div className="shrink-0">
        <InputGroup>
          <InputGroupInput
            aria-label="Search"
            placeholder="Search…"
            type="search"
            className={"*:[input]:text-xs!"}
            size={"xs"}
          />
          <InputGroupAddon align="inline-end">
            <Kbd className="text-xs!">/</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="flex-1 overflow-y-auto">
        {friendList?.map((friend) => (
          <FriendCard key={friend.id} friend={friend} />
        ))}
      </div>
    </div>
  );
}
