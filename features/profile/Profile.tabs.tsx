"use client";

import { startTransition } from "react";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

export function ProfileTabs() {
  const router = useRouter();
  const pathname = usePathname();

  const pathParts = pathname.split("/");
  const lastPart = pathParts[pathParts.length - 1];

  // Detect route type: /social/profile/[slug] or /social/circle/[slug]
  const routeType = pathParts[2]; // "profile" or "circle"
  const slug = pathParts[3];
  const basePath = `/social/${routeType}/${slug}`;

  const tabs = [
    "posts",
    "replies",
    "media",
    "likes",
    "courses",
    "events",
    "livestreams",
    "ecommerce",
  ] as const;

  let activeTab = "posts";
  if ((tabs as readonly string[]).includes(lastPart)) {
    activeTab = lastPart;
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => {
        startTransition(() => {
          if (v === "posts") {
            router.push(basePath);
          } else {
            router.push(`${basePath}/${v}`);
          }
        });
      }}
      className="w-full min-w-0 gap-0! p-0!"
    >
      <div className="sticky top-0 z-10 flex w-full min-w-0 p-0! justify-start overflow-hidden border-b border-border rounded-none backdrop-blur-sm">
        <div className="w-full min-w-0  max-w-full overflow-x-auto overflow-y-hidden scrollbar-hidden">
          <TabsList
            variant={"underline"}
            className="inline-flex h-12 rounded-none! min-w-max flex-nowrap gap-4 py-0! first:pl-4"
          >
            {tabs.map((tab) => (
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
    </Tabs>
  );
}
