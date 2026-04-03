import React from "react";
import { Sparkles, Settings } from "lucide-react";
import {
  ArchiveIcon,
  EditIcon,
  EllipsisIcon,
  FilesIcon,
  FilmIcon,
  ShareIcon,
  TrashIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Group, GroupSeparator } from "@/components/ui/group";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import Link from "next/link";
import { ModeToggle } from "@/components/mode-toggle";

export function FeedsHeader() {
  return (
    <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="flex items-center justify-between px-4 py-3 h-12">
        <h1 className="text-base font-medium">Scroll</h1>
        <Group aria-label="File actions" className="gap-2! hidden md:flex">
          <Link href="/">
            <Button size="sm" variant="outline">
              For You
            </Button>
          </Link>
          <GroupSeparator />
          <Link href="/circle">
            <Button size="sm" variant="outline">
              Following
            </Button>
          </Link>
        </Group>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-muted">
            <Sparkles className="w-5 h-5" />
          </button>
          <ModeToggle />
          <button className="p-2 rounded-full hover:bg-muted">
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
