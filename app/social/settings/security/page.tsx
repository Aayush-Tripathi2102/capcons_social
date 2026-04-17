import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { OptionsCard } from "../_components/OptionsCard";
import { TbAuth2Fa } from "react-icons/tb";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "../_components/SettingsSection";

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
      <SettingsContainer>
        <SettingsDescription>
          Manage your account’s security and keep track of your account’s usage
          including apps that you have connected to your account.
        </SettingsDescription>
        <SettingsList>
          {securityOptions.map((option, index) => (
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