import React from "react";
import SettingHeader from "../../_components/SettingHeader";
import { Radio, RadioGroup } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

function CircleSettingsPrivacyPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/circle/settings" },
          { label: "Privacy & Access" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Decide how open you want to be. Go public to be discoverable or stay
          private to keep things limited.
        </p>
        <div className="mt-4">
          <span className="text-sm font-medium">Keep your profile</span>
          <div className="flex flex-col gap-2 mt-4">
            <RadioGroup defaultValue="public">
              <div className="flex items-start gap-2">
                <Radio
                  id="private"
                  value="private"
                  className="cursor-pointer"
                />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="private" className="cursor-pointer">
                    Private
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Only you can see or post in this circle. To join, someone
                    needs an invitation.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Radio id="public" value="public" className="cursor-pointer" />
                <div className="flex flex-col gap-1">
                  <Label htmlFor="public" className="cursor-pointer">
                    Public
                  </Label>
                  <p className="text-muted-foreground text-xs">
                    Anyone can find and join this circle without an invitation.
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>
      </div>
    </>
  );
}

export default CircleSettingsPrivacyPage;
