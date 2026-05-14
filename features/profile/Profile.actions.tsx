"use client";

import { Button } from "@/components/ui/button";
import { useProfileContext } from "./Profile.context";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, isItMyCtx } from "@/lib/utils";
import {
  useActionFollowAccordingToType,
  useFollowUser,
} from "@/hooks/api/members/queries";
import { TCircleProfileBySlugResponse } from "@/hooks/api/circles/types";
import { Cog6ToothIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/navigation";

export function ProfileActions() {
  const { data: userData, type, isLoading } = useProfileContext();
  const user = userData;
  const userslug = userData?.slug;
  const router = useRouter();
  let isFollowing: boolean | null = null;
  let requestStatus = 0;

  if (type === "circle") {
    const circleData = userData?.data
      ?.data as TCircleProfileBySlugResponse["data"];
    requestStatus = circleData?.circle_request_status || 0;
    isFollowing = null;
  } else {
    isFollowing = userData?.is_following as boolean;
  }

  const { mutateAsync: actionFollow } = useActionFollowAccordingToType(
    type === "user"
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

  if (isLoading) {
    return (
      <div className="flex gap-2">
        <Skeleton className="w-26 h-7 rounded-full" />
        <Skeleton className="w-26 h-7 rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  // if (user.isOwner) {
  //   return (
  //     <Button
  //       variant="outline"
  //       onClick={openEdit}
  //       className="rounded-full font-bold text-[0.9375rem] h-9.5 px-4 border-border"
  //     >
  //       Edit profile
  //     </Button>
  //   );
  // }

  // if (user) {
  //   return (
  //     <Button className="rounded-full h-9.5 px-4 font-bold">
  //       Blocked
  //     </Button>
  //   );
  // }

  return (
    <div className="flex items-center gap-2">
      {/* More options menu */}
      {type === "circle" && (
        <>
          {/* <Button
            variant="outline"
            size="xs"
            aria-label="manage-store"
            className="text-xs! "
          >
            Manage Store
          </Button> */}
          <Button
            variant="outline"
            size="xs"
            aria-label="manage-store"
            className="text-sm! "
            onClick={() => {
              router.push(`/social/circle/settings/${userData?.slug}/basic`);
            }}
          >
            <Cog6ToothIcon className=" size-5 text-foreground stroke-2" />
          </Button>
          <Button
            onClick={handleFollowToggle}
            size="xs"
            aria-label="manage-store"
            className={cn(
              "text-xs! ",
              requestStatus >= 1 && "text-primary border-primary",
            )}
            variant={requestStatus >= 1 ? "outline" : "default"}
          >
            {requestStatus > 1
              ? "Leave Circle"
              : requestStatus === 1
                ? "Requested"
                : "Join Circle"}
          </Button>
        </>
      )}
      {type === "user" &&
        (isItMyCtx(user.id) ? (
          <>
            <Button
              variant="outline"
              size="xs"
              aria-label="manage-store"
              className="text-xs! "
            >
              Share Profile
            </Button>{" "}
            <Button
              variant="default"
              size="xs"
              aria-label="edit-profile"
              className="text-xs! text-white "
            >
              Edit Profile
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outline"
              size="xs"
              aria-label="manage-store"
              className="text-xs! "
            >
              Message
            </Button>
            <Button
              size="xs"
              variant={isFollowing ? "ghost" : "default"}
              aria-label="follow"
              className={cn(
                "text-xs! ",
                isFollowing && "border-primary text-primary",
              )}
              onClick={handleFollowToggle}
            >
              {isFollowing ? "Following" : "Follow"}
            </Button>
          </>
        ))}

      {/* <Menu>
        <MenuTrigger
        className="before:shadow-none!"
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="More options"
              className="rounded-full w-9.5 h-9.5 border! border-border!"
            />
          }
        >
          <MoreHorizontal className="w-5 h-5" />
        </MenuTrigger>
        <MenuPopup className="w-50">
          <MenuItem>Add/remove from Lists</MenuItem>
          <MenuItem>View Moments</MenuItem>
          <MenuSeparator />
          <MenuItem className="text-danger">Block @{user?.slug}</MenuItem>
          <MenuItem className="text-danger">Report @{user?.slug}</MenuItem>
        </MenuPopup>
      </Menu> */}

      {/* Message button (only when following) */}
      {/* {user.isFollowedByViewer && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="Message"
                className="rounded-full w-[2.375rem] h-[2.375rem] border-border"
              />
            }
          >
            <Mail className="w-[1.25rem] h-[1.25rem]" />
          </TooltipTrigger>
          <TooltipPopup>Message</TooltipPopup>
        </Tooltip>
      )} */}

      {/* Follow / Unfollow button */}
      {/* <Button
        onClick={() =>
          mutate({ userId: user._id, isFollowing: user.isFollowedByViewer })
        }
        disabled={isPending}
        aria-pressed={user.isFollowedByViewer}
        variant={user.isFollowedByViewer ? "outline" : "default"}
        
      >
        <span className={cn(user.isFollowedByViewer && "group-hover:hidden")}>
          {user.isFollowedByViewer ? "Following" : "Follow"}
        </span>
        {user.isFollowedByViewer && (
          <span className="hidden group-hover:inline">Unfollow</span>
        )}
      </Button> */}
    </div>
  );
}
