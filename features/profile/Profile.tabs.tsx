"use client";

import { startTransition } from "react";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { ProfileTab } from "@/lib/types/profile.types";
import { useActiveTab, useProfileStore } from "@/stores/profile.store";
import { ProfileFeed } from "./Profile.feed";
import { ProfileMedia } from "./Profile.media";
import { ProfilePinned } from "./Profile.pinned";

export function ProfileTabs() {
  const activeTab = useActiveTab();
  const setActiveTab = useProfileStore((s) => s.setActiveTab);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) =>
        startTransition(() => setActiveTab(v as ProfileTab))
      }
      className="w-full"
    >
      <div className="sticky top-[3.3125rem] z-10 backdrop-blur-sm bg-bg-primary/80 border-b border-border">
        <ScrollArea className="w-full">
          <TabsList
            variant="underline"
            className="w-full h-[3.3125rem] bg-transparent gap-0 p-0"
          >
            {(["posts", "replies", "media", "likes"] as const).map((tab) => (
              <TabsTab
                key={tab}
                value={tab}
                className={cn(
                  "flex-1 capitalize h-full rounded-none text-[0.9375rem] px-0",
                  "text-text-secondary hover:bg-bg-secondary transition-colors duration-150",
                  "data-[selected]:text-text-primary data-[selected]:font-bold",
                  "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-[0.125rem]",
                )}
              >
                {tab}
              </TabsTab>
            ))}
          </TabsList>
        </ScrollArea>
      </div>

      <TabsPanel value="posts" className="mt-0">
        <ProfilePinned />
        <ProfileFeed mode="posts" />
      </TabsPanel>
      <TabsPanel value="replies" className="mt-0">
        <ProfileFeed mode="replies" />
      </TabsPanel>
      <TabsPanel value="media" className="mt-0">
        <ProfileMedia />
      </TabsPanel>
      <TabsPanel value="likes" className="mt-0">
        <ProfileFeed mode="likes" />
      </TabsPanel>
    </Tabs>
  );
}
