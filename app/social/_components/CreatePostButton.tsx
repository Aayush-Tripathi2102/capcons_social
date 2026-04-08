"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlusIcon } from "lucide-react";
import React from "react";
import { CreatePostModal } from "./CreatePostModal";

export function CreatePostButton({ className }: { className?: string }) {
  const [isPostModalOpen, setIsPostModalOpen] = React.useState(false);

  return (
    <div className="contents">
      {!isPostModalOpen && (
        <Button
          className={cn(
            "fixed bottom-20 right-5 z-[999] md:hidden",
            className,
          )}
          size={"icon"}
          aria-label="Create new post"
          onClick={() => setIsPostModalOpen(true)}
        >
          <PlusIcon className="size-6" />
        </Button>
      )}

      <CreatePostModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
      />
    </div>
  );
}
