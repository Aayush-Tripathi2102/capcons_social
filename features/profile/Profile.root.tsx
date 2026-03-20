"use client";

import { cn } from "@/lib/utils";
import { ProfileProvider } from "./Profile.context";

interface ProfileProps {
  userId: string;
  children: React.ReactNode;
  className?: string;
}

export function Profile({ userId, children, className }: ProfileProps) {
  return (
    <ProfileProvider userId={userId}>
      <article
        className={cn(
          "mx-auto min-h-svh w-full min-w-0 max-w-150 border-x border-border",
          className,
        )}
      >
        {children}
      </article>
    </ProfileProvider>
  );
}
