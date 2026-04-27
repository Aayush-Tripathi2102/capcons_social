import React from "react";
import { ChatRealtimeBridge } from "./_components/ChatRealtimeBridge";
import dynamic from "next/dynamic";
import ChatSidebarSkeleton from "./_skeletons/ChatSidebarSkeleton";

const ChatSidebar = dynamic(() => import("./_components/ChatSidebar"), {
  loading: () => <ChatSidebarSkeleton />,
});

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // return <ChatSidebarSkeleton />
  return (
    <>
      <ChatRealtimeBridge />
      <div className="max-w-90 w-full lg:w-90 hidden md:block shrink-0 float-right border-r sticky top-0 h-screen overflow-hidden">
        <ChatSidebar />
      </div>
      <div className="flex-1 bg-card md:max-w-200! w-full min-w-0 h-screen border-r">
        {children}
      </div>
    </>
  );
}
