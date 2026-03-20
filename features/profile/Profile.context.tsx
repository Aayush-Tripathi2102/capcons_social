"use client";

import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { profileQueryKeys, TProfileResponse } from "@/hooks/api";
import { fetchSelfProfile } from "@/hooks/api/profile/queries";

interface ProfileContextValue {
  userId: string;
  user: TProfileResponse | undefined;
  isLoading: boolean;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  userId,
  children,
}: {
  userId: string;
  children: React.ReactNode;
}) {
  // useQuery handles data fetching - RSC prefetch ensures data is ready
  const { data: user, isLoading } = useQuery({
    queryKey: profileQueryKeys.getSelf(userId),
    queryFn: () => fetchSelfProfile(userId),
    staleTime: 60_000,
  });

  return (
    <ProfileContext.Provider value={{ userId, user, isLoading }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfileContext must be inside <Profile>");
  return ctx;
}
