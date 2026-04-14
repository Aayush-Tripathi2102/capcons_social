"use client";

import React from "react";
import { motion } from "motion/react";
import {
  Settings,
  Bookmark,
  Briefcase,
  BadgeCheck,
  Globe,
  Gift,
  LineChart,
  Wrench,
  Power,
} from "lucide-react";
import { CustomAvatar } from "@/components/common/CustomAvatar";
import { cn } from "@/lib/utils";

function SideBarCard({
  title,
  description,
  icon,
  badge,
  badgeVariant,
  isActive,
  isDanger,
}: {
  title: string;
  description?: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: "red" | "green";
  isActive?: boolean;
  isDanger?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50",
        isActive && "bg-muted",
        isDanger && "hover:bg-red-50 dark:hover:bg-red-950/30"
      )}
    >
      <div
        className={cn(
          "mt-0.5 shrink-0 text-muted-foreground",
          isDanger && "text-red-500",
          isActive && "text-foreground"
        )}
      >
        {icon}
      </div>
      <div className="flex flex-col items-start leading-tight">
        <div className="flex items-center gap-2">
          <p
            className={cn(
              "text-xs font-medium text-foreground",
              isDanger && "text-red-500",
              isActive && "font-semibold"
            )}
          >
            {title}
          </p>
          {badge && (
            <span
              className={cn(
                "rounded-lg px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap",
                badgeVariant === "red" &&
                  "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-500",
                badgeVariant === "green" &&
                  "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-500"
              )}
            >
              {badge}
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground line-clamp-1">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

export default function SidebarScreen() {
  const profileName = "Prakhar Sachan";
  
  const sideBarObj = [
    {
      title: profileName,
      description: "Manage integrations, resume, collections, etc.",
      icon: <CustomAvatar fallback={profileName} size="xs" />,
      isActive: false,
    },
    {
      title: "Settings",
      description: "Edit profile, account, notifications, +2 more.",
      icon: <Settings className="size-5" strokeWidth={1.75} />,
    },
    {
      title: "Bookmarks",
      description: "Saved projects and posts to visit later.",
      icon: <Bookmark className="size-5" strokeWidth={1.75} />,
    },
    {
      title: "Job Preferences",
      description: "Your availability and role preferences.",
      icon: <Briefcase className="size-5" strokeWidth={1.75} />,
    },
    {
      title: "Verification",
      description: "Manage identity and other verifications.",
      icon: <BadgeCheck className="size-5" strokeWidth={1.75} />,
    },
    {
      title: "Custom Domain",
      description: "Use your profile as portfolio on your domain.",
      icon: <Globe className="size-5" strokeWidth={1.75} />,
      badge: "Not Connected",
      badgeVariant: "red" as const,
    },
    {
      title: "Invite and Earn",
      description: "See who joined using your invite link.",
      icon: <Gift className="size-5" strokeWidth={1.75} />,
      badge: "New",
      badgeVariant: "green" as const,
    },
    {
      title: "Analytics",
      description: "Views, clicks, and who viewed your profile.",
      icon: <LineChart className="size-5" strokeWidth={1.75} />,
    },
    {
      title: "Tools",
      description: "JobHunt AI, GitHub Recap, and 2 more.",
      icon: <Wrench className="size-5" strokeWidth={1.75} />,
    },
  ];

  return (
    <motion.div 
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="flex w-full flex-col pb-2"
    >
      {sideBarObj.map((item, index) => (
        <React.Fragment key={index}>
          <SideBarCard
            title={item.title}
            description={item.description}
            icon={item.icon}
            badge={item.badge}
            badgeVariant={item.badgeVariant}
            isActive={item.isActive}
          />
        </React.Fragment>
      ))}

      <div className="mt-4">
        <SideBarCard
          title="Log Out"
          icon={<Power className="size-5" strokeWidth={2} />}
          isDanger
        />
      </div>
    </motion.div>
  );
}
