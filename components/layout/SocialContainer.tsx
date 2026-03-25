"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface SocialContainerProps {
  children: React.ReactNode;
}

export const SocialContainer = ({ children }: SocialContainerProps) => {
  const pathname = usePathname();
  const isChatPage = pathname === "/social/chat";
  return (
    <div
      className={cn(
        " border-none! w-full! border-border! transition-all duration-300 ease-in-out flex-1 min-h-svh flex flex-row",
        isChatPage ? "w-20 lg:ml-20" : "w-53 lg:ml-53",
      )}
    >
      {children}
    </div>
  );
};
