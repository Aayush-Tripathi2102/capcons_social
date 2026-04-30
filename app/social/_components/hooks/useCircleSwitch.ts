import React, { useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { localStorageService } from "@/lib/localStorage";
import { useRouter } from "next/navigation";
import { useGetUserCircles } from "@/hooks/api/circles/queries";

const listeners = new Set<() => void>();

const workspaceStore = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => {
    return typeof window !== "undefined" ? localStorageService.getActiveWorkspaceId() : null;
  },
  setActiveId: (id: string) => {
    localStorageService.setActiveWorkspaceId(id);
    listeners.forEach((l) => l());
  },
};

export const useCircleSwitch = () => {
  const queryClient = useQueryClient();
  const { data: workspaces, isPending } = useGetUserCircles();
  const router = useRouter();

  const activeId = useSyncExternalStore(
    workspaceStore.subscribe,
    workspaceStore.getSnapshot,
    workspaceStore.getSnapshot
  );

  const switchCurrentActiveWorkspace = React.useCallback(
    (circleId: string, circleSlug: string) => {
      workspaceStore.setActiveId(circleId);
      queryClient.refetchQueries({ type: "all" });
      router.push(`/social/circle/${circleSlug}?open=true`);
    },
    [queryClient, router]
  );

  const activeCircle = workspaces?.find((w) => w.circle_id === activeId) ?? null;

  return {
    workspaces: workspaces ?? [],
    activeId,
    activeCircle,
    switchCurrentActiveWorkspace,
    isPending,
  };
};
