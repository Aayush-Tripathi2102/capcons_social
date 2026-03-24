"use client";

import { cn } from "@/lib/utils";
import { ProfileProvider } from "./Profile.context";

interface ProfileProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  type?: "user" | "circle";
}

export function Profile({ id, children, className, type = "user" }: ProfileProps) {
  return (
    <ProfileProvider id={id} type={type}>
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
