"use client";

import { createContext, useContext } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchProfile } from "@/lib/api/profile.api";
import { queryKeys } from "@/lib/query-keys";
import type { ProfileUser } from "@/lib/types/profile.types";

interface ProfileContextValue {
  username: string;
  user: ProfileUser | undefined;
  isLoading: boolean;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  username,
  children,
}: {
  username: string;
  children: React.ReactNode;
}) {
  // useQuery handles data fetching - RSC prefetch ensures data is ready
  const { data: user, isLoading } = useQuery({
    queryKey: queryKeys.profile(username),
    queryFn: () => fetchProfile(username),
    staleTime: 60_000,
  });

  return (
    <ProfileContext.Provider value={{ username, user, isLoading }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfileContext(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfileContext must be inside <Profile>");
  return ctx;
}
