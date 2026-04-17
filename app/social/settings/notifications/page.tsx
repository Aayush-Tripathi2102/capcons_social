import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { OptionsCard } from "../_components/OptionsCard";
import { TbStackPush } from "react-icons/tb";
import { MdAlternateEmail } from "react-icons/md";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "../_components/SettingsSection";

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
      <SettingsContainer>
        <SettingsDescription>
          Select your preferences by notification type.
        </SettingsDescription>
        <SettingsList>
          {notificationOptions.map((option, index) => (
            <OptionsCard
              key={index}
              title={option.title}
              description={option.description}
              icon={option.icon}
              href={option.href}
              padding="lg"
            />
          ))}
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
