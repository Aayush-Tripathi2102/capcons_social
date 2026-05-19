"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  BellIcon,
  PlusIcon,
  SettingsIcon,
  SquarePenIcon,
  XIcon,
} from "lucide-react";
import React from "react";
import { CreatePostModal } from "./CreatePostModal";
import { useRouter } from "next/navigation";

export function CreatePostButton({ className }: { className?: string }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = React.useState(false);
  const router = useRouter();
  const actions = [
    {
      label: "Create Post",
      icon: SquarePenIcon,
      onClick: () => {
        setIsOpen(false);
        setIsPostModalOpen(true);
      },
    },
    {
      label: "Settings",
      icon: SettingsIcon,
      onClick: () => {
        setIsOpen(false);
        router.push("/social/settings");
      },
    },
    {
      label: "Notifications",
      icon: BellIcon,
      onClick: () => {
        setIsOpen(false);
        // add your notification logic here
      },
    },
  ];

  return (
    <div className="contents">
      {!isPostModalOpen && (
        <div className="fixed bottom-20 right-5 z-[999] md:hidden">
          <div className="flex flex-col items-end gap-3">
            {actions.map((action, index) => {
              const Icon = action.icon;

              return (
                <div
                  key={action.label}
                  className={cn(
                    "flex items-center gap-2 transition-all duration-300",
                    isOpen
                      ? "translate-y-0 scale-100 opacity-100"
                      : "pointer-events-none translate-y-4 scale-95 opacity-0",
                  )}
                  style={{
                    transitionDelay: isOpen
                      ? `${index * 60}ms`
                      : `${(actions.length - index) * 40}ms`,
                  }}
                >
                  

                  <Button
                    size="icon"
                    aria-label={action.label}
                    onClick={action.onClick}
                    className="size-11 rounded-full shadow-lg"
                  >
                    <Icon className="size-5" />
                  </Button>
                </div>
              );
            })}

            <Button
              className={cn("size-12 rounded-full shadow-xl", className)}
              size="icon"
              aria-label={isOpen ? "Close actions" : "Open actions"}
              onClick={() => setIsOpen((prev) => !prev)}
            >
              {isOpen ? (
                <XIcon className="size-6" />
              ) : (
                <PlusIcon className="size-6" />
              )}
            </Button>
          </div>
        </div>
      )}

      <CreatePostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
      />
    </div>
  );
}