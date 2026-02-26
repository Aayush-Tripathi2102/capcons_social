import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { LocalStorageKey } from "@/config/constants";

interface WorkspaceData {
  id: string;
  name: string;
  logo?: string;
}

interface WorkspaceState {
  activeWorkspace: string | null;
  workspaces: Record<string, WorkspaceData>;

  // Actions
  setActiveWorkspace: (id: string | null) => void;
  setWorkspaces: (workspaces: WorkspaceData[]) => void;
  syncFromLocalStorage: () => void;
  clearWorkspaces: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    immer((set) => ({
      activeWorkspace: null,
      workspaces: {},

      setActiveWorkspace: (id) => {
        set((state) => {
          state.activeWorkspace = id;
          if (id) {
            localStorage.setItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE, id);
          } else {
            localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
          }
        });
      },

      setWorkspaces: (workspaces) => {
        set((state) => {
          state.workspaces = workspaces.reduce(
            (acc, ws) => {
              acc[ws.id] = ws;
              return acc;
            },
            {} as Record<string, WorkspaceData>,
          );
        });
      },

      syncFromLocalStorage: () => {
        const id = localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
        if (id) {
          set((state) => {
            state.activeWorkspace = id;
          });
        }
      },

      clearWorkspaces: () => {
        set((state) => {
          state.activeWorkspace = null;
          state.workspaces = {};
        });
        localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
        localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERID);
      },
    })),
    {
      name: "workspace-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
