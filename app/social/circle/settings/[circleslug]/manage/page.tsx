import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import {
  SettingsContainer,
  SettingsDescription,
  SettingsList,
} from "@/app/social/settings/_components/SettingsSection";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function CircleSettingsManagePage() {
  return (
    <>
      <SettingHeader
        items={[
          {
            label: "Settings",
            href: `/social/circle/settings/`,
          },
          { label: "Message Requests" },
        ]}
      />
      <SettingsContainer>
        <SettingsDescription>
          Get notified when someone requests to join your Circle and select to
          accept or decline.
        </SettingsDescription>
        <SettingsList>
          <div className="flex items-center gap-16 w-full justify-between">
            <div className="flex flex-col gap-1">
              <Label htmlFor={"message_requests"} className="cursor-pointer">
                Message Requests
              </Label>
              <p className="text-muted-foreground text-xs">
                You’ll receive a notification whenever someone requests to join
                your Circle chat room giving you the choice to accept or
                decline.
              </p>
            </div>
            <Switch
              defaultChecked
              id={"message_requests"}
              className={"cursor-pointer"}
            />
          </div>
        </SettingsList>
      </SettingsContainer>
    </>
  );
}
