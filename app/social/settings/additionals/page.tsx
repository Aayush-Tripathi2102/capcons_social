import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { cn } from "@/lib/utils";
import { LiaCookieSolid } from "react-icons/lia";
import { OptionsCard } from "../_components/OptionsCard";
import { BsFileEarmarkLock, BsFileEarmarkRichtext } from "react-icons/bs";
import { IoMdHelpCircleOutline } from "react-icons/io";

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

export default function AdditionalSettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Additional" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Check out other places for helpful information to learn more about
          capcons products and services.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              icon={item.icon}
              // href={item.href}
              className={cn("py-2")}
            />
          ))}
        </div>
      </div>
    </>
  );
}
