import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import { Label } from "@/components/ui/label";
import { RiCheckDoubleFill } from "react-icons/ri";
import { Switch } from "@/components/ui/switch";

export default function PrivacyMessagesSettingsPage() {
  const messagesOptions = [
    {
      title: "Allow messages from",
      options: [
        {
          title: "No",
          active: true,
        },
        { title: "Everyone", active: false },
        {
          title: "People who are in common circles or connections with me",
          active: false,
        },
        { title: "Connections", active: false },
      ],
    },
  ];
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Privacy and Safety", href: "/social/settings/privacy" },
          { label: "Direct Messages" },
        ]}
      />
      <div className="flex-1 space-y-6 md:max-w-150! w-full min-w-0 pb-20 p-4">
        {messagesOptions.map((group, index) => (
          <div key={index} className="flex flex-col gap-3">
            <p className="text-sm font-medium text-muted-foreground">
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
        <hr />
        <Label
          className="flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50 justify-between cursor-pointer"
          htmlFor={"read-recipt"}
        >
          <div className="flex items-center gap-5">
            <RiCheckDoubleFill className="size-5" />
            <div className="flex flex-col">
              <p className="text-sm font-medium">Show read receipts</p>
              <p className="text-muted-foreground text-xs">
                Let people you’re messaging with know when you’ve seen their
                messages. Read receipts are not shown on message requests.
              </p>
            </div>
          </div>
          <Switch
            className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
            defaultChecked={true}
            id={"read-recipt"}
          />
        </Label>
      </div>
    </>
  );
}
