import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { OptionsCard } from "../_components/OptionsCard";
import { TbStackPush } from "react-icons/tb";
import { MdAlternateEmail } from "react-icons/md";

export default function NotificationsSettingsPage() {
  const notificationOptions = [
    {
      title: "Push Notifications",
      description:
        "Instant alerts on your device for real-time updates and activity.",
      icon: <TbStackPush className="size-5" />,
      href: "/social/settings/notifications/push",
    },
    {
      title: "Email Notifications",
      description:
        "Updates and messages delivered to your inbox at your convenience.",
      icon: <MdAlternateEmail className="size-5" />,
      href: "/social/settings/notifications/email",
    },
  ];

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Notifications" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Select your preferences by notification type.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {notificationOptions.map((option, index) => (
            <OptionsCard
              key={index}
              title={option.title}
              description={option.description}
              icon={option.icon}
              href={option.href}
              className="py-2"
            />
          ))}
        </div>
      </div>
    </>
  );
}
