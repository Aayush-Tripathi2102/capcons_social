"use client";
import React, { useState } from "react";
import SettingHeader from "../../_components/SettingHeader";
import { OptionsCard } from "../../_components/OptionsCard";
import { User } from "lucide-react";
import { MdAlternateEmail, MdLocationOn } from "react-icons/md";
import { HiMiniLanguage } from "react-icons/hi2";
import { IoMdMale } from "react-icons/io";
import { FaBirthdayCake } from "react-icons/fa";

import {
  Dialog,
  DialogTrigger,
  DialogPopup,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogPanel,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function useFormDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const openDialog = () => setIsOpen(true);
  const closeDialog = () => setIsOpen(false);
  return { isOpen, setIsOpen, openDialog, closeDialog };
}

function AccountOptionDialog({
  title,
  description,
  triggerChild,
  children,
  onSubmit,
}: {
  title: string;
  description: string;
  triggerChild: React.ReactNode;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const { isOpen, setIsOpen, closeDialog } = useFormDialog();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(e);
    closeDialog();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="w-full text-left outline-none">
        {triggerChild}
      </DialogTrigger>
      <DialogPopup>
        <form onSubmit={handleSubmit}>
          <DialogHeader className="gap-0!">
            <DialogTitle className={"text-sm md:text-base font-medium!"}>
              Update {title}
            </DialogTitle>
            <DialogDescription className={"text-xs md:text-sm text-muted-foreground"}>
              Modify your {title.toLowerCase()} settings here.
            </DialogDescription>
          </DialogHeader>
          <DialogPanel className="h-full">
            {children}
            <DialogFooter className="mt-4 p-0! bg-transparent border-none">
              <DialogClose render={<Button type="button" size={"xs"} variant="ghost" />}>
                Cancel
              </DialogClose>
              <Button size={"xs"} type="submit" className="text-white">Save Changes</Button>
            </DialogFooter>
          </DialogPanel>
        </form>
      </DialogPopup>
    </Dialog>
  );
}

export default function AccountInfoSettingsPage() {
  const optionsObject = [
    {
      title: "Username",
      description: "Redhair",
      icon: <User className="size-5" />,
    },
    {
      title: "Email",
      description: "vipinbhati347@gmail.com",
      icon: <MdAlternateEmail className="size-5" />,
    },
    {
      title: "Country",
      description: "India",
      icon: <MdLocationOn className="size-5" />,
    },
    {
      title: "Language",
      description: "English (US)",
      icon: <HiMiniLanguage className="size-5" />,
    },
    {
      title: "Gender",
      description: "Male",
      icon: <IoMdMale className="size-5" />,
    },
    {
      title: "Birthday",
      description: "14 April 2005",
      icon: <FaBirthdayCake className="size-5" />,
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
            <AccountOptionDialog
              key={index}
              title={item.title}
              description={item.description}
              triggerChild={
                <OptionsCard
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                  className={"py-2"}
                />
              }
              onSubmit={(e) => {
                console.log(`Submitted ${item.title} update.`);
              }}
            >
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium">{item.title}</label>
                <input
                  type="text"
                  defaultValue={item.description}
                  className="flex h-9 w-full rounded-lg border border-input bg-background/50 px-3 py-1 text-sm shadow-[0_1px_--theme(--color-black/4%)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                  required
                />
              </div>
            </AccountOptionDialog>
          ))}
        </div>
      </div>
    </>
  );
}
