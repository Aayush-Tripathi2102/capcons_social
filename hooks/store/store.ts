import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { LocalStorageKey } from "@/config/constants";
import { TMiniCircleResponse } from "@/hooks/api/circles/types";

export interface WorkspaceStore {
  activeWorkspace: string | null;
  workspaces: Record<string, TMiniCircleResponse["circles"][number]>;

  setWorkspace: (
    circleId: string,
    data: TMiniCircleResponse["circles"][number]
  ) => void;

  setMultipleWorkspaces: (items: TMiniCircleResponse["circles"]) => void;

  clearWorkspaces: () => void;

  setActiveWorkspace: (circleId: string | null) => void;
  clearActiveWorkspace: () => void;

  getWorkspace: (circleId: string) => TMiniCircleResponse["circles"][number] | null;
  getAllWorkspaces: () => Record<string, TMiniCircleResponse["circles"][number]>;
  getActiveWorkspace: () => TMiniCircleResponse["circles"][number] | null;
}

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    immer((set, get) => ({
      activeWorkspace: null,
      workspaces: {},

      setWorkspace: (circleId, data) =>
        set((state) => {
          state.workspaces[circleId] = data;
        }),

      setMultipleWorkspaces: (items) =>
        set((state) => {
          items.forEach((info) => {
            state.workspaces[info.circle_id] = info;
          });
        }),

      clearWorkspaces: () =>
        set((state) => {
          state.workspaces = {};
        }),

      setActiveWorkspace: (circleId) =>
        set((state) => {
          state.activeWorkspace = circleId;
        }),

      clearActiveWorkspace: () =>
        set((state) => {
          state.activeWorkspace = null;
        }),

      getWorkspace: (circleId) => get().workspaces[circleId] ?? null,

      getAllWorkspaces: () => get().workspaces,

      getActiveWorkspace: () => {
        const id = get().activeWorkspace;
        if (!id) return null;
        return get().workspaces[id] ?? null;
      },
    })),
    {
      name: LocalStorageKey.CURRENT_ACTIVE_USER_WORKSPACES_INFO,
      partialize: (state) => ({
        workspaces: state.workspaces,
        activeWorkspace: state.activeWorkspace,
      }),
    }
  )
);
