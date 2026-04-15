import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { SettingsSidebar } from "../_components/SettingsSidebar";
import { OptionsCard } from "../_components/OptionsCard";
import { TbAuth2Fa } from "react-icons/tb";

export default function SecuritySettingsPage() {
  const securityOptions = [
    {
      title: "Two factor authentication",
      description: "Help protect your account from unauthorised access",
      icon: <TbAuth2Fa className="size-5" />,
      href: "/social/settings/security/apps",
    },
  ];
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Security" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Manage your account’s security and keep track of your account’s usage
          including apps that you have connected to your account.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {securityOptions.map((option, index) => (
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