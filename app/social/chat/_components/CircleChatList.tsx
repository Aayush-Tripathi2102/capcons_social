import React, { memo } from 'react'
import { ChatListCard } from "./ChatListCard";

const MOCK_DATE_OFFSET = 7 * 24 * 60 * 60 * 1000;

// Pre-generate mock data outside the component 
// This ensures Math.random() is evaluated exactly once at module load, making the React render phase pure.
const MOCK_MESSAGES = Array.from({ length: 20 }).map((_, i) => {
  const offset = Math.random() * MOCK_DATE_OFFSET;
  return {
    id: i,
    isRead: i % 2 === 0,
    date: new Date(Date.now() - offset).toISOString(),
    type: "circle" as const,
  };
});

function CircleChatList() {
  return (
    <div className='flex flex-col gap-1.5 h-full min-h-0'>
      {MOCK_MESSAGES.map((msg) => (
        <ChatListCard key={msg.id} isRead={msg.isRead} date={msg.date} id={msg.id} type={msg.type}/>
      ))}
    </div>
  );
}

export default memo(CircleChatList)
