"use client";

import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { generateFallback } from "@/lib/utils";
import { useCircleSwitch } from "./hooks/useCircleSwitch";
import { motion } from "motion/react";
import { Check } from "lucide-react";

export default function UserCircleList() {
  const { workspaces, activeId, switchCurrentActiveWorkspace } =
    useCircleSwitch();

  return (
    <motion.div
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="flex w-full flex-col pb-2 gap-2"
    >
      <div className="text-sm font-medium text-foreground px-1 ">
        Your Circles
      </div>
      {(workspaces ?? []).map((ws) => {
        const isActive = ws.circle_id === activeId;

        return (
          <div
            key={ws.circle_id}
            onClick={() =>
              switchCurrentActiveWorkspace(
                ws.circle_id,
                ws.circleData?.slug ?? "",
              )
            }
            className={`flex flex-row flex-1 w-full items-center cursor-pointer gap-3 p-2 rounded-lg transition-colors ${
              isActive ? "bg-accent" : "hover:bg-accent/50"
            }`}
          >
            <Avatar className="size-8 rounded-md shrink-0">
              <AvatarImage
                src={
                  ws.circleData?.profile.logo_url ||
                  generateFallback(ws.role_name)
                }
                alt=""
              />
              <AvatarFallback className="rounded-md bg-black/20 text-white text-xs">
                {ws.circleData?.circle_name?.[0]?.toUpperCase() ??
                  ws.role_name[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col leading-tight overflow-hidden">
              <span className="text-xs font-medium truncate">
                {ws.circleData?.circle_name ?? ws.role_name}
              </span>
              {ws.circleData?.profile.tagline && (
                <span className="text-xs text-muted-foreground truncate">
                  {ws.circleData.profile.tagline}
                </span>
              )}
            </div>

            {isActive && (
              <Check className="size-4 ml-auto text-primary shrink-0" />
            )}
          </div>
        );
      })}
    </motion.div>
  );
}
