import React from "react";
import Image from "next/image";

import SettingHeader from "../_components/SettingHeader";
import {
  SettingsContainer,
  SettingsDescription,
} from "../_components/SettingsSection";

export default function SubscriptionSettingsPage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/settings" },
          { label: "Subscriptions" },
        ]}
      />

      <SettingsContainer className="flex flex-col items-center justify-center min-h-[70vh]">
        <Image
          src="/coming-soon.svg"
          alt="Coming Soon"
          width={320}
          height={320}
          className="w-72 h-72 md:w-96 md:h-96 object-contain"
          priority
        />

        <SettingsDescription className="text-center mt-4">
          Subscription management is coming soon.
        </SettingsDescription>
      </SettingsContainer>
    </>
  );
}
