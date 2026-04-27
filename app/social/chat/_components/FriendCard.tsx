import { TProfileUI } from '@/hooks/api'
import { EnhancedImage } from '@/components/ehnanceImage'
import Link from 'next/link'
import React from 'react'

export function FriendCard({ friend }: { friend: TProfileUI }) {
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