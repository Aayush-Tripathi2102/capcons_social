"use client";
import { EnhancedImage } from "@/components/ehnanceImage";
import { VerificationBadge } from "@/components/feed/components/VerificationBadge";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetProfileAccordingToTypeById,
} from "@/hooks/api/circles/queries";
import { ArrowLeft, Bell, Info } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo } from "react";

function CircleProfileData({
  username,
  type,
}: {
  username: string;
  type: "circle" | "user";
}) {
  const { data: profileData, isLoading } = useGetProfileAccordingToTypeById({
    id: username,
    type: type,
    enabled: !!username,
  });
  if (isLoading) {
    return <Skeleton className="h-10 w-32" />;
  }

  return (
    <div className="flex gap-2 items-center">
      <Avatar className={"size-8"}>
        <EnhancedImage
          alt={profileData?.name ?? "User"}
          src={
            profileData?.pfp_url ??
            "https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?w=128&h=128&dpr=2&q=80"
          }
          className={"size-8!"}
          width={40}
          height={40}
        />
      </Avatar>
      <div>
        <span className="flex items-center gap-1">
          <h1 className="text-sm font-medium">{profileData?.name}</h1>
          <VerificationBadge />
        </span>
        <p className="text-xs! text-muted-foreground">@{profileData?.slug}</p>
      </div>
    </div>
  );
}

function ChatHeader({
  username,
  type,
}: {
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
          <CircleProfileData
            username={username}
            type={type}
          />
        </div>
        <div className="ml-auto flex gap-0 items-center">
          {/* <ModeToggle /> */}
          <Link href={`/social/chat/settings/${username}`}>
            <Button variant="ghost" className="rounded-full" size="icon">
              <Info className="size-4" />
            </Button>
          </Link>
          <Button variant="ghost" className="rounded-full" size="icon">
            <Bell className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default memo(ChatHeader);
