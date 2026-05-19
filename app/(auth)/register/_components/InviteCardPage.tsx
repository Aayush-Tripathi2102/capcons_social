import Image from "next/image";
import React from "react";
import { cn } from "@/lib/utils";
import { useGetProfile, useGetServerConfig } from "@/hooks/api";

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
  const { data: profile } = useGetProfile();
  const { data: serverConfig } = useGetServerConfig();

  console.log(profile);
  console.log(serverConfig);

  return (
    <div className={cn("overflow-hidden rounded  bg-card shadow-lg ring-.5 ring-primary", className)}>
      <div className="relative">
        {/* Gradient cover */}
        <div className="relative h-28 w-full overflow-hidden bg-linear-to-br from-indigo-400 via-purple-400 to-pink-300">
          <Image src={"/invite/invitebg.png"} alt="Cover" fill className="object-cover" />
        </div>

        <div className="absolute -bottom-10 left-4 h-24 w-24 overflow-hidden rounded border border-white shadow-md">
          <Image
            src={profile?.profile_picture || "/invite/person.png"}
            alt={name ?? "Profile"}
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* Profile info */}
      <div className="px-4 pb-5 pt-12 space-y-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-sm font-semibold text-foreground">{profile?.name}</span>
          <span className="text-sm text-muted-foreground">{profile?.username}</span>
        </div>
        <p className="text-xs italic text-muted-foreground">{profile?.bio}</p>
      </div>
    </div>
  );
}
