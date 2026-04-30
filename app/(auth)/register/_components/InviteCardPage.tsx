import Image from "next/image";
import React from "react";
import { cn } from "@/lib/utils";

interface InviteCardPageProps {
  name?: string;
  username?: string;
  bio?: string;
  pfpUrl?: string;
  coverUrl?: string;
  className?: string;
}

export default function InviteCardPage({
  name = "Anshika Kaushik",
  username = "@lifeofanshi",
  bio = "Crafting digital experiences with passion and precision.",
  pfpUrl = "/invite/person.png",
  coverUrl = "/invite/invitebg.png",
  className,
}: InviteCardPageProps) {
  return (
    <div className={cn("overflow-hidden rounded-md border border-primary/80 bg-card shadow-sm ring-.5 ring-primary", className)}>
      <div className="relative">
        {/* Gradient cover */}
        <div className="relative h-28 w-full overflow-hidden bg-linear-to-br from-indigo-400 via-purple-400 to-pink-300">
          <Image src={coverUrl} alt="Cover" fill className="object-cover" />
        </div>

        <div className="absolute -bottom-10 left-4 h-24 w-24 overflow-hidden rounded-md border border-white shadow-md">
          <Image
            src={pfpUrl}
            alt={name ?? "Profile"}
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* Profile info */}
      <div className="px-4 pb-5 pt-12 space-y-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">{name}</span>
          <span className="text-sm text-muted-foreground">{username}</span>
        </div>
        <p className="text-xs italic text-muted-foreground">{bio}</p>
      </div>
    </div>
  );
}
