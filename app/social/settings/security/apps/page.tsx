import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function AppsSettingsPage() {
  const optionsObject = [
    {
      title: "Authentication app",
      description:
        "Use a mobile authentication app to get a verification code to enter every time you log in to Capcons.",
      icon: (
        <span>
          <svg
            viewBox="-.7 -.1 511.9 511.9"
            xmlns="http://www.w3.org/2000/svg"
            className="size-12"
          >
            <path
              d="m479.8 511.8h-449.1c-17.4 0-31.4-14.1-31.4-31.4v-449.1c0-17.4 14.1-31.4 31.4-31.4h449.1c17.4 0 31.4 14.1 31.4 31.4v449.1c0 17.4-14 31.4-31.4 31.4z"
              fill="#0078d7"
            />
            <path
              d="m351.4 159.8c0 1.5 0 2.9-.1 4.4-11.6-2.5-23.7-4.5-36.2-6.1-.9-32.3-27.3-58.2-59.8-58.2s-59 25.9-59.8 58.2c-12.5 1.6-24.6 3.6-36.2 6.1-.1-1.5-.1-3-.1-4.5 0-53.1 43-96.2 96.2-96.2 52.9.2 96 43.2 96 96.3zm-95.7 288.4c169.8-71.4 143.9-253.2 143.9-253.2-39.6-14.8-89.6-23.6-144.1-23.6s-104.5 8.8-144.1 23.6c0 0-25.9 181.8 143.9 253.2z"
              fill="#fff"
            />
            <path
              d="m302.5 333.7c0 2.1-.1 4.1-.4 6.1h-93.3c-.3-2-.4-4-.4-6.1 0-21.2 14-39.1 33.3-45-13-5.4-22.2-18.2-22.2-33.2 0-19.9 16.1-35.9 35.9-35.9s35.9 16.1 35.9 35.9c0 15-9.2 27.8-22.2 33.2 19.4 5.8 33.4 23.8 33.4 45z"
              fill="#0078d7"
            />
          </svg>
        </span>
      ),
      active: false,
    },
    {
      title: "Auth app",
      active: true,
      description:
        "Use a mobile authentication app to get a verification code to enter every time you log in to Capcons.",
      icon: (
        <span>
          <svg
            version="1.1"
            baseProfile="basic"
            id="Layer_1"
            xmlns="http://www.w3.org/2000/svg"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            x="0px"
            y="0px"
            viewBox="0 0 512 512"
            xmlSpace="preserve"
            className="size-12"
          >
            <path
              fill="#1A73E8"
              d="M440,255.99997v0.00006C440,273.12085,426.12085,287,409.00003,287H302l-46-93.01001l49.6507-85.9951
	c8.56021-14.82629,27.51834-19.9065,42.34518-11.34724l0.00586,0.0034c14.82776,8.55979,19.90875,27.51928,11.34857,42.34682
	L309.70001,225h99.30002C426.12085,225,440,238.87917,440,255.99997z"
            />
            <path
              fill="#EA4335"
              d="M348.00174,415.34897l-0.00586,0.00339c-14.82684,8.55927-33.78497,3.47903-42.34518-11.34723L256,318.01001
	l-49.65065,85.99509c-8.5602,14.82629-27.51834,19.90652-42.34517,11.34729l-0.00591-0.00342
	c-14.82777-8.55978-19.90875-27.51929-11.34859-42.34683L202.29999,287L256,285l53.70001,2l49.6503,86.00214
	C367.91049,387.82968,362.8295,406.78918,348.00174,415.34897z"
            />
            <path
              fill="#FBBC04"
              d="M256,193.98999L242,232l-39.70001-7l-49.6503-86.00212
	c-8.56017-14.82755-3.47919-33.78705,11.34859-42.34684l0.00591-0.00341c14.82683-8.55925,33.78497-3.47903,42.34517,11.34726
	L256,193.98999z"
            />
            <path
              fill="#34A853"
              d="M248,225l-36,62H102.99997C85.87916,287,72,273.12085,72,256.00003v-0.00006
	C72,238.87917,85.87916,225,102.99997,225H248z"
            />
            <polygon
              fill="#185DB7"
              points="309.70001,287 202.29999,287 256,193.98999 "
            />
          </svg>
        </span>
      ),
    },
  ];
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Security", href: "/social/settings/security" },
          { label: "Apps" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          See information about your account, download an archive of your data,
          or learn about your account deactivation options
        </p>
        <div className="flex flex-col gap-2 mt-4">
          {optionsObject.map((item, index) => (
            <Label
              key={index}
              className="flex items-center gap-6 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50 justify-between cursor-pointer"
              htmlFor={item.title}
            >
              <div className="flex items-center gap-5">
                {item.icon}
                <div className="flex flex-col">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-muted-foreground text-xs">
                    {item.description}
                  </p>
                </div>
              </div>
              <Switch
                className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]"
                defaultChecked={item.active}
                id={item.title}
              />
            </Label>
          ))}
        </div>
      </div>
    </>
  );
}
