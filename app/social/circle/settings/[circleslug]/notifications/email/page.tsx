"use client";
import React, { useState } from "react";
import SettingHeader from "@/app/social/settings/_components/SettingHeader";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { MdAlternateEmail } from "react-icons/md";

export default function NotificationsEmailSettingsPage() {
  const [emailEnable, setEmailEnable] = useState<boolean>(false);
  const pushObject = [
    {
      title: "Email Notifications",
      description:
        "Updates and messages delivered to your inbox at your convenience.",
      icon: <MdAlternateEmail className="size-5" />,
      href: "/social/settings/notifications/email",
      active: emailEnable,
    },
  ];

  const ifemailEnableOptions = [
    {
      title: "Related to you and your posts",
      options: [
        {
          title: "Direct Message",
          active: false,
        },
        { title: "Posts", active: false },
        { title: "Requests", active: false },
      ],
    },
    {
      title: "From Capcons",
      options: [
        {
          title: "News about capcons product and feature updates",
          active: true,
        },
        { title: "Tips on getting more out of capcons", active: false },
        { title: "Suggestions for recommended circles", active: false },
        { title: "Suggestions for recommended accounts", active: false },
      ],
    },
  ];
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Notifications", href: "/social/settings/notifications" },
          { label: "Email" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Get push notifications to find out what’s going on when you’re not on
          X. You can turn them off anytime.
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {pushObject.map((option, index) => (
            <Label
              key={index}
              className="flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50 justify-between cursor-pointer"
              htmlFor={option.title}
            >
              <div className="flex items-center gap-5">
                {option.icon}
                <div className="flex flex-col">
                  <p className="text-sm font-medium">{option.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {option.description}
                  </p>
                </div>
              </div>
              <Switch
                className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
                checked={option.active}
                onCheckedChange={(val) => {
                  setEmailEnable(val);
                }}
                id={option.title}
              />
            </Label>
          ))}
        </div>
        {emailEnable &&
          ifemailEnableOptions.map((group, index) => (
            <div key={index} className="mt-6 flex flex-col gap-3 border-t">
              <p className="text-sm font-medium text-muted-foreground mt-4">
                {group.title}
              </p>

              {/* Options */}
              {group.options.map((item, i) => (
                <Label
                  key={i}
                  className="flex items-center gap-6 rounded-lg justify-between cursor-pointer"
                  htmlFor={item.title}
                >
                  <div className="flex flex-col">
                    <p className="text-sm font-medium">{item.title}</p>
                  </div>

                  <Switch
                    className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
                    defaultChecked={item.active}
                    id={item.title}
                  />
                </Label>
              ))}
            </div>
          ))}
      </div>
    </>
  );
}
