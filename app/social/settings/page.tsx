"use client"
import { useRouter } from "next/navigation";
import SettingHeader from "./_components/SettingHeader";

export default function SettingsPage() {
  const router = useRouter()
  router.push(`/social/settings/account`)
  return (
    <>
      <SettingHeader items={[{ label: "Settings" }]} />
    </>
  );
}
