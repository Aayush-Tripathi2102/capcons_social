import React from "react";
import { CircleSettingsSidebar } from "./_components/CircleSettingsSidebar";

export default function CircleSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="flex-1 bg-card md:max-w-150! w-full min-w-0 pb-20 min-h-svh">
        {children}
      </div>
      <div className="min-w-90 lg:w-90 hidden md:block shrink-0  float-right  h-screen">
        <CircleSettingsSidebar />
      </div>
    </>
  );
}
