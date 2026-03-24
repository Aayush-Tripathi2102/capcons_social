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
import { useWorkspaceStore } from "@/hooks/store/store";
import { generateFallback } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { localStorageService } from "@/lib/localStorage";
import { useLogout } from "@/hooks/api/auth";
import { Spinner } from "./ui/spinner";

import { useRouter } from "next/navigation";

export function WorkspaceSwitcher() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const { mutateAsync: LogoutUserFromWorkSpaceMutateAsync, isPending } =
    useLogout();

  const active = activeWorkspaceId ? workspaces[activeWorkspaceId] : null;

  const switchCurrentActiveWorkspace = (e: string) => {
    setActiveWorkspace(e);
    localStorageService.setActiveWorkspaceId(e);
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
                active?.logo_url || generateFallback(active?.circle_name || "W")
              }
              alt=""
            />
            <AvatarFallback className="rounded-md bg-black/20 text-white">
              {active?.circle_name?.[0]?.slice(0, 2)?.toUpperCase() ?? "W"}
            </AvatarFallback>
          </Avatar>

          <div className="grid flex-1 text-left text-white text-xsm leading-tight">
            <span className="truncate font-medium">
              {active?.circle_name ??
                "Select Circle"}
            </span>

            {active?.currency && (
              <span className="truncate text-white/60 text-xs">
                {active.currency}
              </span>
            )}
          </div>
        </div>
      </MenuTrigger>

      <MenuPopup className="w-72 grid rounded-xl overflow-clip">
        <MenuRadioGroup onValueChange={switchCurrentActiveWorkspace}>
          {Object.values(workspaces).map((ws) => (
            <MenuRadioItem
              key={ws.circle_id}
              value={ws.circle_id}
              className={"flex w-full"}
            >
              <div className="flex flex-row flex-1 w-full items-center cursor-pointer gap-2">
                <Avatar className="size-7.5 rounded-md">
                  <AvatarImage
                    src={ws.logo_url || generateFallback(ws.circle_name)}
                    alt=""
                  />
                  <AvatarFallback className="rounded-md bg-black/20 text-white text-xs">
                    {ws.circle_name[0]}
                  </AvatarFallback>
                </Avatar>

                <div className="flex flex-col leading-tight">
                  <span className="text-xsm font-medium">{ws.circle_name}</span>
                  <span className="text-xs opacity-60">{ws.currency}</span>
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
          {"Create Circle"}
        </MenuItem>

        <MenuItem
          onClick={async () => await LogoutUserFromWorkSpaceMutateAsync()}
          className="flex items-center w-full cursor-pointer mt-2 gap-2"
          disabled={isPending}
        >
          {isPending ? <Spinner /> : <BiLogOut className="size-4" />}
          {"Logout"}
        </MenuItem>
      </MenuPopup>
    </Menu>
  );
}
