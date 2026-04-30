"use client";

import { Plus } from "lucide-react";
import { BiLogOut } from "react-icons/bi";

import {
  Menu,
  MenuTrigger,
  MenuPopup,
  MenuItem,
  MenuSeparator,
  MenuRadioGroup,
  MenuRadioItem,
} from "@/components/ui/menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { generateFallback } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { localStorageService } from "@/lib/localStorage";
import { useLogout } from "@/hooks/api/auth";
import { Spinner } from "./ui/spinner";

import { useRouter } from "next/navigation";
import { TCircleMembershipRole } from "@/hooks/api";
import { TUserCircleWithProfile, useGetUserCircles } from "@/hooks/api/circles/queries";
import { useEffect, useState } from "react";

export function WorkspaceSwitcher() {
  const [activeCircle, setActiveCircleId] = useState<TUserCircleWithProfile>();
  const queryClient = useQueryClient();
  const { data: workspaces } = useGetUserCircles();
  console.log("workspaces", workspaces);
  const activeWorkspaceId = localStorageService.getActiveWorkspaceId();
  const router = useRouter();
  const { mutateAsync: LogoutUserFromWorkSpaceMutateAsync, isPending } =
    useLogout();

  const active = activeWorkspaceId
    ? (workspaces as TCircleMembershipRole[])?.find(
        (w) => w.circle_id === activeWorkspaceId,
      )
    : null;
  useEffect(() => {
    setActiveCircleId(active);
  }, [active]);
  console.log("active", active);
  const switchCurrentActiveWorkspace = (e: string) => {
    console.log(e);
    localStorageService.setActiveWorkspaceId(e);
    setActiveCircleId(workspaces?.find((w) => w.circle_id === e));
    queryClient.refetchQueries({ type: "all" });
    router.push("/");
  };

  return (
    <Menu>
      <MenuTrigger className="flex items-center">
        <div className="flex gap-2 items-center">
          <Avatar className="size-7 rounded-md">
            <AvatarImage
              src={
                activeCircle?.circleData?.profile.logo_url ||
                generateFallback(activeCircle?.role_name || "W")
              }
              alt=""
            />
            <AvatarFallback className="rounded-md bg-black/20 text-white">
              {"W"}
            </AvatarFallback>
          </Avatar>
        </div>
      </MenuTrigger>

      <MenuPopup align="end" className="w-72 grid rounded-xl overflow-clip">
        <MenuRadioGroup onValueChange={switchCurrentActiveWorkspace}>
          {Object?.values(workspaces)?.map((ws) => (
            <MenuRadioItem
              key={ws.circle_id}
              value={ws.circle_id}
              className={"flex w-full"}
            >
              <div className="flex flex-row flex-1 w-full items-center cursor-pointer gap-2">
                <Avatar className="size-7.5 rounded-md">
                  <AvatarImage
                    src={
                      ws.circleData?.profile.logo_url ||
                      generateFallback(ws.role_name)
                    }
                    alt=""
                  />
                  <AvatarFallback className="rounded-md bg-black/20 text-white text-xs">
                    {ws.circleData?.circle_name}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col leading-tight">
                  <span className="text-xsm font-medium">
                    {ws.circleData?.circle_name}
                  </span>
                  <span className="text-xs opacity-60 line-clamp-1">
                    {ws.circleData?.profile.tagline}
                  </span>
                </div>
              </div>
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>

        <MenuSeparator />

        <MenuItem
          onSelect={() => console.log("Create Workspace")}
          className="flex items-center w-full gap-2 cursor-pointer"
        >
          <Plus className="size-4" />
          Create Circle
        </MenuItem>

        <MenuItem
          onClick={async () => await LogoutUserFromWorkSpaceMutateAsync()}
          className="flex items-center w-full cursor-pointer mt-2 gap-2"
          disabled={isPending}
        >
          {isPending ? <Spinner /> : <BiLogOut className="size-4" />}
          Logout
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}
