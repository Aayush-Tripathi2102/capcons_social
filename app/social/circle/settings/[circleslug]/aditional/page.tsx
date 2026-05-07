import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "@/app/social/settings/_components/SettingsSection";
import React from "react";
import { OptionsCard } from "../../_components/OptionsCard";
import SettingHeader from "../../_components/SettingHeader";
import { BsFileEarmarkLock, BsFileEarmarkRichtext } from "react-icons/bs";
import { IoMdHelpCircleOutline } from "react-icons/io";
import { LiaCookieSolid } from "react-icons/lia";

const optionsObject = [
  {
    title: "Cookie Policy",
    icon: <LiaCookieSolid className="size-5" />,
    href: "/social/settings/account/info",
  },
  {
    title: "Privacy Policy",
    icon: <BsFileEarmarkLock className="size-5" />,
    href: "/social/settings/account/password",
  },
  {
    title: "Terms of service",
    icon: <BsFileEarmarkRichtext className="size-5" />,
    href: "/social/settings/account",
  },
  {
    title: "Help center",
    icon: <IoMdHelpCircleOutline className="size-5" />,
    href: "/social/settings/account",
  },
];

export default function CircleSettingsAdditionalResource() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Additional" },
        ]}
      />
      <SettingsContainer>
        <SettingsDescription>
          Check out other places for helpful information to learn more about
          capcons products and services.
        </SettingsDescription>
        <SettingsList>
          {optionsObject.map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              icon={item.icon}
              // href={item.href}
              padding="lg"
            />
          ))}
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
