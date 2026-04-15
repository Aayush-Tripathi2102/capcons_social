"use client";
import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { User } from "lucide-react";
import { MdOutlineBlock } from "react-icons/md";
import { OptionsCard } from "../_components/OptionsCard";
import { TbPassword } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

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
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Check out other places for helpful information to learn more about
          capcons products and services.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.slice(0, 2).map((item, index) => (
            <OptionsCard
              key={index}
              title={item.title}
              description={item.description}
              icon={item.icon}
              href={item.href}
              className={cn(
                "py-2",
                item.isDanger && "hover:bg-red-50 dark:hover:bg-red-950/30",
              )}
              isDanger={item.isDanger}
            />
          ))}
          <AlertDialog>
            <AlertDialogTrigger>
              <OptionsCard
                title={optionsObject[2].title}
                description={optionsObject[2].description}
                icon={optionsObject[2].icon}
                href={optionsObject[2].href}
                className={cn(
                  "py-2",
                  optionsObject[2].isDanger && "hover:bg-red-50 dark:hover:bg-red-950/30",
                )}
                isDanger={optionsObject[2].isDanger}
              />
            </AlertDialogTrigger>
            <AlertDialogPopup>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-sm md:text-base font-semibold">Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-xs md:text-sm">
                  This action cannot be undone. This will deactivate your account and remove your data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogClose render={<Button size="xs" variant="ghost" />}>
                  Cancel
                </AlertDialogClose>
                <AlertDialogClose render={<Button size="xs" variant="destructive" />}>
                  Deactivate Account
                </AlertDialogClose>
              </AlertDialogFooter>
            </AlertDialogPopup>
          </AlertDialog>
        </div>
      </div>
    </>
  );
}
