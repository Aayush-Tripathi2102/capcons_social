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
          "min-h-svh border-x border-border w-full",
          className,
        )}
      >
        {children}
      </article>
    </ProfileProvider>
  );
}
