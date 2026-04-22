import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { MessagesSquare } from "lucide-react";
import React from "react";
import { TProfileUI, useGetFriendListTransformed } from "@/hooks/api";
import { EnhancedImage } from "@/components/ehnanceImage";
import Link from "next/link";

function FriendCard({ friend }: { friend: TProfileUI }) {
  return (
    <Link href={`/social/chat/p/${friend.id}`} className="w-full">
      <div className="flex items-center justify-start gap-3 rounded-xl hover:bg-muted cursor-pointer px-2 py-2 transition-colors">
        <div>
          <EnhancedImage
            alt={friend.name}
            src={friend.profile_picture}
            className="size-11 rounded-full object-cover"
            width={44}
            height={44}
          />
        </div>
        <div className="flex flex-col">
          <span className="text-xs md:text-sm font-medium">{friend.name}</span>
          <span className="text-xs text-primary">@{friend.username}</span>
        </div>
      </div>
    </Link>
  );
}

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
        <span className="text-sm md:text-base font-medium">Friends</span>
        <MessagesSquare
          className="size-4 md:size-5"
          onClick={toggleFriendList}
        />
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
