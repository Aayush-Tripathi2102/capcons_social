import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { cn } from "@/lib/utils";
import { MdOutlineBlock } from "react-icons/md";
import { TbPassword } from "react-icons/tb";
import { OptionsCard } from "../_components/OptionsCard";

const privacyOptionsObject = [
  {
    title: "Mute & Block",
    description: "Mute accounts or block users to control your experience.",
    icon: <MdOutlineBlock className="size-5" />,
    href: "/social/settings/privacy/controls",
  },
  {
    title: "Direct Messages",
    description: "Decide who can message you and manage message settings.",
    icon: <TbPassword className="size-5" />,
    href: "/social/settings/privacy/messages",
  },
];

export default function PrivacySettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Privacy and Safety" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Check out other places for helpful information to learn more about
          capcons products and services.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {privacyOptionsObject.slice(0, 2).map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
              href={item.href}
              className={cn("py-2")}
            />
          ))}
        </div>
      </div>
    </>
  );
}
