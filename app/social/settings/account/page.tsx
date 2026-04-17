"use client";
import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { User } from "lucide-react";
import { MdOutlineBlock } from "react-icons/md";
import { OptionsCard } from "../_components/OptionsCard";
import { TbPassword } from "react-icons/tb";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "../_components/SettingsSection";

const optionsObject = [
  {
    title: "Account information",
    description:
      "See your account information like your phone number and email address.",
    icon: <User className="size-5" />,
    href: "/social/settings/account/info",
  },
  {
    title: "Change your password",
    description: "Change your password at any time.",
    icon: <TbPassword className="size-5" />,
    href: "/social/settings/account/password",
  },
  {
    title: "Deactivate your account",
    description: "Deactivate your account at any time.",
    icon: <MdOutlineBlock className="size-5 text-destructive" />,
    href: "/social/settings/account",
    isDanger: true,
  },
];

export default function AccountSettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Your Account" },
        ]}
      />
      <SettingsContainer>
        <SettingsDescription>
          Check out other places for helpful information to learn more about
          capcons products and services.
        </SettingsDescription>
        <SettingsList>
          {optionsObject.slice(0, 2).map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
              href={item.href}
              // isDanger={item.isDanger}
              padding="lg"
            />
          ))}
          <AlertDialog>
            <AlertDialogTrigger>
              <OptionsCard
                title={optionsObject[2].title}
                description={optionsObject[2].description}
                icon={optionsObject[2].icon}
                isDanger={optionsObject[2].isDanger}
                padding="lg"
              />
            </AlertDialogTrigger>
            <AlertDialogPopup>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-sm md:text-base font-semibold">
                  Are you absolutely sure?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-xs md:text-sm">
                  This action cannot be undone. This will deactivate your account
                  and remove your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose render={<Button size="xs" variant="ghost" />}>
                  Cancel
                </AlertDialogClose>
                <AlertDialogClose
                  render={<Button size="xs" variant="destructive" />}
                >
                  Deactivate Account
                </AlertDialogClose>
              </AlertDialogFooter>
            </AlertDialogPopup>
          </AlertDialog>
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
