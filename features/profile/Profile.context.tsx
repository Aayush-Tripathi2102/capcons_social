"use client";

import { createContext, useContext } from "react";
import { useGetProfileAccordingToType } from "@/hooks/api/circles/queries";
import { TProfileAccordingToType } from "@/hooks/api/circles/types";

interface ProfileContextValue {
  /** Resolved entity id when profile is loaded; falls back to route slug/id while loading. */
  id: string;
  data?: TProfileAccordingToType;
  isLoading: boolean;
  type: "user" | "circle";
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  id,
  children,
  type = "user",
}: {
  id: string;
  children: React.ReactNode;
  type?: "user" | "circle";
}) {
  const { data: profileData, isLoading } = useGetProfileAccordingToType({type, id, enabled: true});

  return (
    <ProfileContext.Provider
      value={{
        id: profileData?.id ?? id,
        data: profileData,
        isLoading,
        type,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfileContext must be inside <Profile>");
  return ctx;
}
