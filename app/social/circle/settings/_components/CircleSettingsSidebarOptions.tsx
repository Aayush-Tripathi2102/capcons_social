"use client";
import React, { memo } from "react";
import { motion } from "motion/react";
import {
  User,
  Lock,
  Bell,
  Monitor,
  HelpCircle,
  MessageCircle,
  Image,
} from "lucide-react";
import { useParams, usePathname } from "next/navigation";
import { OptionsCard } from "./OptionsCard";
import { HiMiniLanguage } from "react-icons/hi2";

function CircleSettingsSidebarOptions() {
  const pathname = usePathname();
  const { circleslug } = useParams<{ circleslug: string }>();
  const sideBarObj = [
    {
      title: "Basics",
      icon: <User className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/basic`,
    },
    {
      title: "Privacy and Access",
      icon: <Lock className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/privacy`,
    },
    {
      title: "Imagery",
      // eslint-disable-next-line jsx-a11y/alt-text
      icon: <Image className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/imagery`,
    },
    {
      title: "Language",
      icon: <HiMiniLanguage className="size-5" />,
      href: `/social/circle/settings/${circleslug}/language`,
    },
    {
      title: "Notifications",
      icon: <Bell className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/notifications`,
    },
    {
      title: "Invite friends",
      icon: <Monitor className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/invite`,
    },
    {
      title: "Message requests",
      icon: <MessageCircle className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/manage`,
    },
    {
      title: "Additional resources",
      icon: <HelpCircle className="size-5" strokeWidth={1.75} />,
      href: `/social/circle/settings/${circleslug}/aditional`,
    },
  ];

  return (
    <motion.div
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="flex w-full flex-col pb-2 gap-2"
    >
      {sideBarObj.map((item, index) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <React.Fragment key={index}>
            <OptionsCard
              title={item.title}
              // icon={item.icon}
              isActive={isActive}
              href={item.href}
            />
          </React.Fragment>
        );
      })}
    </motion.div>
  );
}

export default memo(CircleSettingsSidebarOptions);