"use client";
import type { ChatParticipant } from "@/app/social/chat/_data/chatData";
import { EnhancedImage } from "@/components/ehnanceImage";
import { VerificationBadge } from "@/components/feed/components/VerificationBadge";
import { ModeToggle } from "@/components/mode-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetProfileAccordingToType } from "@/hooks/api/circles/queries";
import { ArrowLeft, Bell, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { memo } from "react";

function CircleProfileData({
  profile,
  username,
  type,
}: {
  profile?: Pick<ChatParticipant, "handle" | "name" | "verified">;
  username: string;
  type: "circle" | "user";
}) {
  const { data: userData, isLoading } = useGetProfileAccordingToType({
    id: username,
    type: type,
    enabled: !!username && !profile,
  });

  if (profile) {
    return (
      <div>
        <span className="flex items-center gap-1">
          <h1 className="text-sm font-medium">{profile.name}</h1>
          {profile.verified ? <VerificationBadge /> : null}
        </span>
        <p className="text-xs! text-muted-foreground">@{profile.handle}</p>
      </div>
    );
  }

  if (isLoading) {
    return <Skeleton className="w-full h-37.5 sm:h-50" />;
  }

  return (
    <div>
      <span className="flex items-center gap-1">
        <h1 className="text-sm font-medium">{userData?.name}</h1>
        <VerificationBadge />
      </span>
      <p className="text-xs! text-muted-foreground">@{userData?.slug}</p>
    </div>
  );
}

function ChatHeader({
  profile,
  username,
  type,
}: {
  profile?: ChatParticipant;
  username: string;
  type: "circle" | "user";
}) {
  const router = useRouter();

  return (
    <div className="sticky top-0 z-12  border-b  border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="flex items-center justify-start h-12.5 gap-4 px-4 py-3">
        <ArrowLeft
          className="size-5 cursor-pointer"
          onClick={() => router.back()}
        />
        <div className="flex gap-2 items-center">
          <Avatar className={"size-8"}>
            <EnhancedImage
              alt={profile?.name ?? "User"}
              src={
                profile?.avatarUrl ??
                "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
              }
              className={"size-8!"}
              width={40}
              height={40}
            />
            {/* <AvatarFallback className="size-10! bg-amber-200!">LT</AvatarFallback> */}
          </Avatar>
          <CircleProfileData
            profile={profile}
            username={username}
            type={type}
          />
        </div>
        <div className="ml-auto flex gap-0 items-center">
          {/* <ModeToggle /> */}
          <Button variant="ghost" className="rounded-full" size="icon">
            <Info className="size-4" />
          </Button>
          <Button variant="ghost" className="rounded-full" size="icon">
            <Bell className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default memo(ChatHeader);
