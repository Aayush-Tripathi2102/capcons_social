import React from "react";
import SettingHeader from "../_components/SettingHeader";
import { SettingsSidebar } from "../_components/SettingsSidebar";

export default function PrivacySettingsPage() {
  return (
    <>
        <SettingHeader items={[{ label: "Settings" , href: "/social/settings" }, { label: "Privacy" }]} />
    </>
  );
}