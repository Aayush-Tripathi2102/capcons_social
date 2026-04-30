import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import React from "react";
import { useActionFollowAccordingToType } from "@/hooks/api";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useGetCircleProfileBySlug } from "@/hooks/api/circles/queries";

export function CircleCard({
  circle,
}: {
  circle: {
    circle_id: string;
    circle_name: string;
    logo_url: string;
    dark_logo_url: string;
    circle_slug: string;
    total_member: number;
  };
}) {
  const { data: circleData } = useGetCircleProfileBySlug({
    slug: circle?.circle_slug ?? "",
    enabled: !!circle?.circle_slug,
  });
  const requestStatus = circleData?.circle_request_status ?? 0;
  const { mutateAsync: actionFollow } = useActionFollowAccordingToType({
    type: "circle",
    circleId: circle?.circle_id ?? "",
    circleSlug: circle?.circle_slug ?? "",
    action: requestStatus >= 1 ? "leave" : "join",
  });

  const handleFollowToggle = async () => {
    await actionFollow();
  };

  return (
    <div className="flex gap-2 w-full justify-between items-start">
      <div className="flex items-start gap-2">
        <Link href={`/social/circle/${circle?.circle_slug}`}>
          <Avatar className="size-10 cursor-pointer">
            <AvatarImage
              src={circle?.logo_url}
              alt={`${circle?.circle_name}'s profile photo`}
              className={"border-none! size-12 object-cover"}
            />
            <AvatarFallback className="text-xl font-bold bg-bg-secondary text-text-primary ">
              {circle?.circle_name?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        <div>
          <Link href={`/social/circle/${circle?.circle_slug}`}>
            <div className="text-sm font-medium">{circle?.circle_name}</div>
          </Link>
          <Link href={`/social/circle/${circle?.circle_slug}`}>
            <div className="text-xs text-primary">
              {circle?.circle_slug.length > 0 ? `@${circle?.circle_slug}` : ""}
            </div>
          </Link>
        </div>
      </div>
      <Button
        onClick={handleFollowToggle}
        size="xs"
        aria-label="manage-store"
        className={cn("text-xs!", requestStatus >= 1 && "text-primary border-primary")}
        variant={requestStatus >= 1 ? "outline" : "default"}
      >
        {requestStatus > 1
          ? "Leave Circle"
          : requestStatus === 1
            ? "Requested"
            : "Join Circle"}
      </Button>
    </div>
  );
}
