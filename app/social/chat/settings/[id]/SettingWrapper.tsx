import SettingHeader from "@/app/social/settings/_components/SettingHeader";
import { Label } from "@/components/ui/label";
import React from "react";
import { RiCheckDoubleFill } from "react-icons/ri";
import { Switch } from "@/components/ui/switch";
import { Radio, RadioGroup } from "@/components/ui/radio-group";

const messagesOptions = [
  {
    title: "Allow messages from",
    description:
      "See your account information like your phone number and email address.",
    options: [
      {
        title: "No",
        value: "no",
      },
      { title: "Everyone", value: "everyone" },
      {
        title: "People who are in common circles or connections with me",
        value: "common",
      },
      { title: "Connections", value: "connections" },
    ],
  },
];

export default function SettingWrapper({ userId }: { userId: string }) {
  return (
    <div>
      <SettingHeader
        items={[
          { label: "Messages", href: `/social/chat/p/${userId}` },
          { label: "Settings" },
        ]}
      />

      <div className="flex-1 space-y-6 w-full min-w-0 pb-20 p-4">
        {messagesOptions.map((group, index) => (
          <div key={index} className="flex flex-col gap-3">
            <div>
              <p className="text-sm font-medium ">{group.title}</p>
              <p className="text-xs text-muted-foreground">
                {group.description}
              </p>
            </div>

            {/* Options */}
            <RadioGroup defaultValue={"no"}>
              {group.options.map((item, i) => (
                <Label
                  key={i}
                  className="flex items-center gap-6 rounded-lg justify-between cursor-pointer"
                  htmlFor={item.title}
                >
                  <div className="flex flex-col">
                    <p className="text-sm font-medium">{item.title}</p>
                  </div>
                  <Radio value={item.value} />
                </Label>
              ))}
            </RadioGroup>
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
    </div>
  );
}
