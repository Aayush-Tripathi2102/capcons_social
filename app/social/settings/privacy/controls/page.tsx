import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import { MdOutlineBlock } from "react-icons/md";
import { TbMessage2 } from "react-icons/tb";
import { OptionsCard } from "../../_components/OptionsCard";
import { cn } from "@/lib/utils";

const controlsOptionsObject = [
  {
    title: "Blocked accounts (25)",
    description:
      "Control who can see your posts, tag you, and interact with your media.",
    icon: <MdOutlineBlock className="size-5" />,
    href: "/social/settings/privacy/controls/blocked",
  },
  {
    title: "Muted accounts (62)",
    description: "Mute accounts or block users to control your experience.",
    icon: <TbMessage2 className="size-5" />,
    href: "/social/settings/privacy/controls/muted",
  },
];

export default function PrivacyControlsSettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Privacy and Safety", href: "/social/settings/privacy" },
          { label: "Controls" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Manage the accounts, words, and notifications that you’ve muted or
          blocked.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {controlsOptionsObject.map((item, index) => (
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
