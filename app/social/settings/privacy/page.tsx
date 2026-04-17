import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { MdOutlineBlock } from "react-icons/md";
import { TbPassword } from "react-icons/tb";
import { OptionsCard } from "../_components/OptionsCard";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "../_components/SettingsSection";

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
      <SettingsContainer>
        <SettingsDescription>
          Check out other places for helpful information to learn more about
          capcons products and services.
        </SettingsDescription>
        <SettingsList>
          {privacyOptionsObject.slice(0, 2).map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
              href={item.href}
              padding="lg"
            />
          ))}
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
