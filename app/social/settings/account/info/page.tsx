import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";
import { User } from "lucide-react";
import { MdAlternateEmail, MdLocationOn } from "react-icons/md";
import { HiMiniLanguage } from "react-icons/hi2";
import { IoMdMale } from "react-icons/io";
import { FaBirthdayCake } from "react-icons/fa";

export default function AccountInfoSettingsPage() {
    const optionsObject = [
      {
        title: "Username",
        description: "Redhair",
        icon: <User className="size-5" />,
        href: "/social/settings/account/info",
      },
      {
        title: "Email",
        description: "vipinbhati347@gmail.com",
        icon: <MdAlternateEmail className="size-5" />,
        href: "/social/settings/account/info",
      },
      {
        title: "Country",
        description: "India",
        icon: <MdLocationOn className="size-5" />,
        href: "/social/settings/account/info",
      },
      {
        title: "Language",
        description: "English (US)",
        icon: <HiMiniLanguage className="size-5" />,
        href: "/social/settings/account/info",
      },
      {
        title: "Gender",
        description: "Male",
        icon: <IoMdMale className="size-5" />,
        href: "/social/settings/account/info",
      },
      {
        title: "Birthday",
        description: "14 April 2005",
        icon: <FaBirthdayCake className="size-5" />,
        href: "/social/settings/account/info",
      },
    ];

  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Your Account", href: "/social/settings/account" },
          { label: "Personal Information" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          See information about your account, download an archive of your data,
          or learn about your account deactivation options
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
              href={item.href}
              className={"py-2"}
            />
          ))}
        </div>
      </div>
    </>
  );
}