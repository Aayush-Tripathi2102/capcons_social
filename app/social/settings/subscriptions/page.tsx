import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { SettingsContainer, SettingsDescription } from "../_components/SettingsSection";

export default function SubscriptionSettingsPage() {
  return (
    <>
        <SettingHeader items={[{ label: "Settings" , href: "/social/settings" }, { label: "Subscriptions" }]} />
        <SettingsContainer>
          <SettingsDescription>
            Manage your subscriptions.
          </SettingsDescription>
        </SettingsContainer>
    </>
  );
}