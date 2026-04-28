import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/components/ui/preview-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useActionFollowAccordingToType, useFollowUser } from "@/hooks/api";
import { useGetProfileAccordingToType } from "@/hooks/api/circles/queries";
import { TCircleProfileBySlugResponse } from "@/hooks/api/circles/types";
import { cn } from "@/lib/utils";
import Link from "next/link";
import React, { useState } from "react";

export interface UserCardProps {
  children: React.ReactElement;
  slug: string;
  authorType: "circle" | "user";
}

function UserCardSkeleton() {
  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Top row: avatar + action buttons */}
      <div className="flex items-center">
        <Skeleton className="size-10 rounded-full shrink-0" />
        <div className="flex gap-2 w-full justify-end items-center">
          <Skeleton className="size-4 rounded-sm" />
          <Skeleton className="size-4 rounded-sm" />
          <Skeleton className="h-6 w-14 rounded-md" />
        </div>
      </div>
      {/* Name + username + bio */}
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-3.5 w-32 rounded-sm" />
        <Skeleton className="h-3 w-44 rounded-sm" />
        <div className="flex flex-col gap-1 mt-1">
          <Skeleton className="h-3 w-full rounded-sm" />
          <Skeleton className="h-3 w-3/4 rounded-sm" />
        </div>
      </div>
    </div>
  );
}

export function UserCard({ children, slug, authorType }: UserCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: profileData, isPending } = useGetProfileAccordingToType({
    type: authorType,
    id: slug,
    enabled: isOpen && !!slug,
  });
  const user = profileData;
  const userslug = user?.slug;

  let isFollowing: boolean | null = null;
  let requestStatus = 0;

  if (authorType === "circle") {
    const circleData = profileData?.data
      ?.data as TCircleProfileBySlugResponse["data"];
    requestStatus = circleData?.circle_request_status || 0;
    isFollowing = null;
  } else {
    isFollowing = profileData?.is_following as boolean;
  }

  const { mutateAsync: actionFollow } = useActionFollowAccordingToType(
    authorType === "user"
      ? {
          type: "user",
          userslug: userslug ?? "",
          userId: user?.id ?? "",
          action: isFollowing ? "unfollow" : "follow",
        }
      : {
          type: "circle",
          circleId: user?.id ?? "",
          circleSlug: userslug ?? "",
          action: requestStatus >= 1 ? "leave" : "join",
        },
  );

  const handleFollowToggle = async () => {
    await actionFollow();
  };

  const profileLink =
    authorType === "user"
      ? `/social/profile/${slug}`
      : `/social/circle/${slug}`;

  return (
    <PreviewCard open={isOpen} onOpenChange={setIsOpen}>
      <PreviewCardTrigger delay={0} closeDelay={0} render={children} />
      <PreviewCardPopup
        align="start"
        sideOffset={5}
        className={"flex-col! gap-2 rounded-2xl!"}
      >
        {isPending ? (
          <div onClick={(e) => e.stopPropagation()} className="w-full">
            <UserCardSkeleton />
          </div>
        ) : (
          <div onClick={(e) => e.stopPropagation()} className="w-full">
            <div className="flex">
              <div className="flex flex-col gap-2">
                <Link
                  href={profileLink}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                  scroll
                >
                  <Avatar className="size-10 cursor-pointer border border-border">
                    <AvatarImage
                      src={profileData?.pfp_url}
                      alt={`'s profile photo`}
                      className={"border-none! rounded-full"}
                    />
                    <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
                      {profileData?.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              </div>
              <div className="flex gap-2 w-full justify-end items-center">
                <Button
                  size={"icon-xs"}
                  variant={"outline"}
                  aria-label="Open emoji picker"
                  className="flex items-center justify-center size-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-4 cursor-pointer"
                  >
                    <path
                      d="M18 2v2M6 2v2"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11.995 13h.01m-.01 4h.01m3.986-4H16m-8 0h.009M8 17h.009"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M3.5 8h17M2.5 12.243c0-4.357 0-6.536 1.252-7.89C5.004 3 7.02 3 11.05 3h1.9c4.03 0 6.046 0-7.298 1.354C21.5 5.707 21.5 7.886 21.5 12.244v.513c0 4.357 0 6.536-1.252 7.89C18.996 22 16.98 22 12.95 22h-1.9c-4.03 0-6.046 0-7.298-1.354C2.5 19.293 2.5 17.114 2.5 12.756v-.513zM3 8h18"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Button>
                <Button
                  size={"icon-xs"}
                  variant={"outline"}
                  aria-label="Open emoji picker"
                  className="flex items-center justify-center size-7 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-4 cursor-pointer"
                  >
                    <path
                      d="M8.5 14.5H15.5M8.5 9.5H12"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M14.1706 20.8905C18.3536 20.6125 21.6856 17.2332 21.9598 12.9909C22.0134 12.1607 22.0134 11.3009 21.9598 10.4707C21.6856 6.22838 18.3536 2.84913 14.1706 2.57107C12.7435 2.47621 11.2536 2.47641 9.8294 2.57107C5.64639 2.84913 2.31441 6.22838 2.04024 10.4707C1.98659 11.3009 1.98659 12.1607 2.04024 12.9909C2.1401 14.536 2.8234 15.9666 3.62791 17.1746C4.09501 18.0203 3.78674 19.0758 3.30021 19.9978C2.94941 20.6626 2.77401 20.995 2.91484 21.2351C3.05568 21.4752 3.37026 21.4829 3.99943 21.4982C5.24367 21.5285 6.08268 21.1757 6.74868 20.6846C7.1264 20.4061 7.31527 20.2668 7.44544 20.2508C7.5756 20.2348 7.83177 20.3403 8.34401 20.5513C8.8044 20.7409 9.33896 20.8579 9.8294 20.8905C11.2536 20.9852 12.7435 20.9854 14.1706 20.8905Z"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Button>

                <Button
                  variant={
                    isFollowing || requestStatus >= 1 ? "outline" : "default"
                  }
                  className={cn(
                    "text-xs! ",
                    (isFollowing || requestStatus >= 1) &&
                      "border-primary text-primary",
                  )}
                  size={"xs"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFollowToggle();
                  }}
                >
                  {authorType === "user"
                    ? isFollowing
                      ? "Following"
                      : "Follow"
                    : requestStatus === 1
                      ? "Requested"
                      : requestStatus > 1
                        ? "Leave"
                        : "Join"}
                </Button>
              </div>
            </div>
            <div>
              <Link
                href={profileLink}
                onClick={(e) => e.stopPropagation()}
                scroll
              >
                <Button
                  variant={"link"}
                  className="inline-flex w-fit! text-sm justify-start! text-left! p-0! mx-0! font-bold whitespace-nowrap"
                >
                  {profileData?.name}
                </Button>
              </Link>
              <p className="text-xs text-muted-foreground w-full whitespace-nowrap">
                @{profileData?.slug} &bull; {profileData?.members_count}{" "}
                followers
              </p>
              <p className="text-xs w-full line-clamp-2 mt-2">
                {profileData?.description}
              </p>
            </div>
          </div>
        )}
      </PreviewCardPopup>
    </PreviewCard>
  );
}
