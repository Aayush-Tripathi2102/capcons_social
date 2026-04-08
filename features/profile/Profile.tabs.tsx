"use client";

import { startTransition } from "react";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ProfileTab } from "@/lib/types/profile.types";
import { useActiveTab, useProfileStore } from "@/stores/profile.store";
import { ProfileFeed } from "./Profile.feed";
import { ProfileMedia } from "./Profile.media";
import dynamic from "next/dynamic";
import { ProfileFeedSkeleton } from "./skeletons";
import EditorLoader from "@/app/social/_components/EditorLoader";
import { localStorageService } from "@/lib/localStorage";
import { useCreatePost } from "@/hooks/api";

const ProfilePinned = dynamic(
  () => import("@/features/profile").then((m) => m.ProfilePinned),
  { loading: () => <ProfileFeedSkeleton /> },
);

const Editor = dynamic(
  () => import("@/components/posts/_editor/editor").then((mod) => mod.Editor),
  {
    loading: () => <EditorLoader />,
    ssr: false,
  },
);

export function ProfileTabs() {
  const { mutateAsync: createPost } = useCreatePost();
  const activeTab = useActiveTab();
  const setActiveTab = useProfileStore((s) => s.setActiveTab);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) =>
        startTransition(() => setActiveTab(v as ProfileTab))
      }
      className="w-full min-w-0 gap-0! p-0!"
    >
      <div className="sticky top-0 z-10 flex w-full min-w-0 p-0! justify-start overflow-hidden border-b border-border rounded-none backdrop-blur-sm">
        <div className="w-full min-w-0  max-w-full overflow-x-auto overflow-y-hidden scrollbar-hidden">
          <TabsList
            variant={"underline"}
            className="inline-flex h-12 rounded-none! min-w-max flex-nowrap gap-4 py-0! first:pl-4"
          >
            {(
              [
                "posts",
                "replies",
                "media",
                "likes",
                "courses",
                "events",
                "livestreams",
                "ecommerce",
              ] as const
            ).map((tab) => (
              <TabsTab
                key={tab}
                value={tab}
                className={cn(
                  "capitalize h-full rounded-none text-sm! py-0!",
                  "text-text-secondary hover:bg-transparent! active:text-muted! transition-colors duration-150",
                  "data-selected:text-text-primary data-selected:font-bold",
                  "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-[0.125rem]",
                  "shrink-0",
                )}
              >
                {tab}
              </TabsTab>
            ))}
          </TabsList>
        </div>
      </div>
      <Editor
        className="border-t-0! border-b!"
        onSubmit={async (data) => {
          const autherId = localStorageService.getActiveUserId() ?? "";
          const media = data.media.map((item) => item.url);
          const isPoll = data.poll !== null ? true : false;

          if (!isPoll) {
            await createPost({
              author_id: autherId,
              author_type: "user",
              content: data.content,
              links: media,
              tags: data.hashtags,
              is_poll: isPoll,
            });
          } else {
            await createPost({
              author_id: autherId,
              author_type: "user",
              content: "",
              links: media,
              tags: data.hashtags,
              is_poll: isPoll,
              poll: {
                question: data.content,
                options:
                  data.poll?.options.map((option) => {
                    return {
                      id: "",
                      text: option.text,
                      votes: 0,
                    };
                  }) || [],
                expires_at: data.poll?.duration || "0",
                is_active: true,
              },
            });
          }
        }}
      />

      <TabsPanel value="posts" className="mt-0!">
        <ProfilePinned />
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
      <TabsPanel value="courses" className="mt-0">
        <ProfileFeed mode="likes" />
      </TabsPanel>
      <TabsPanel value="events" className="mt-0">
        <ProfileFeed mode="likes" />
      </TabsPanel>
      <TabsPanel value="livestreams" className="mt-0">
        <ProfileFeed mode="likes" />
      </TabsPanel>
      <TabsPanel value="ecommerce" className="mt-0">
        <ProfileFeed mode="likes" />
      </TabsPanel>
    </Tabs>
  );
}
