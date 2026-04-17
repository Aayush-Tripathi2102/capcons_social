"use client";
import React, { memo } from "react";
import { motion } from "motion/react";
import {
  User,
  CreditCard,
  ShieldCheck,
  Lock,
  Bell,
  Monitor,
  HelpCircle,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { OptionsCard } from "./OptionsCard";



function SidebarOptions() {
  const pathname = usePathname();

  const sideBarObj = [
    {
      title: "Your account",
      icon: <User className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/account",
    },
    {
      title: "Subscriptions",
      icon: <CreditCard className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/subscriptions",
    },
    {
      title: "Security and account access",
      icon: <ShieldCheck className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/security",
    },
    {
      title: "Privacy and safety",
      icon: <Lock className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/privacy",
    },
    {
      title: "Notifications",
      icon: <Bell className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/notifications",
    },
    {
      title: "Display",
      icon: <Monitor className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/display",
    },
    {
      title: "Additional resources",
      icon: <HelpCircle className="size-5" strokeWidth={1.75} />,
      href: "/social/settings/additionals",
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
              icon={item.icon}
              isActive={isActive}
              href={item.href}
            />
          </React.Fragment>
        );
      })}
    </motion.div>
  );
}

export default memo(SidebarOptions);