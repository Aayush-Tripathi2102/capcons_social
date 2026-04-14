import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { SettingsSidebar } from "../_components/SettingsSidebar";

export default function NotificationsSettingsPage() {
  return (
    <>
        <SettingHeader items={[{ label: "Settings" , href: "/social/settings" }, { label: "Notifications" }]} />
    </>
  );
}