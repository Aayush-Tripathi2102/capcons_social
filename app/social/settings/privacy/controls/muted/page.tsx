import React from "react";
import SettingHeader from "../../../_components/SettingHeader";
import { UserListCard } from "../../_components/UserListCard";

export default function PrivacyControlsMutedSettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Privacy and Safety", href: "/social/settings/privacy" },
          { label: "Controls", href: "/social/settings/privacy/controls" },
          { label: "Muted" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Manage the accounts that you’ve muted
        </p>
        <div className="flex flex-col gap-2 mt-4">
          <UserListCard target="muted" />
          {/* {controlsOptionsObject.map((item, index) => (
               <OptionsCard
                 key={index}
                 title={item.title}
                 description={item.description}
                 icon={item.icon}
                 href={item.href}
                 className={cn("py-2")}
               />
             ))} */}
        </div>
      </div>
    </>
  );
}
