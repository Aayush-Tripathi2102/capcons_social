import { create } from "zustand";
import { ProfileTab } from "@/lib/types/profile.types";

interface ProfileUIState {
  activeTab:       ProfileTab;
  isEditOpen:      boolean;
  isBioExpanded:   boolean;
  setActiveTab:    (tab: ProfileTab) => void;
  openEditModal:   () => void;
  closeEditModal:  () => void;
  toggleBio:       () => void;
}

export const useProfileStore = create<ProfileUIState>((set) => ({
  activeTab:      "posts",
  isEditOpen:     false,
  isBioExpanded:  false,
  setActiveTab:   (tab) => set({ activeTab: tab }),
  openEditModal:  () => set({ isEditOpen: true }),
  closeEditModal: () => set({ isEditOpen: false }),
  toggleBio:      () => set((s) => ({ isBioExpanded: !s.isBioExpanded })),
}));

// Fine-grained selectors
export const useActiveTab    = () => useProfileStore((s) => s.activeTab);
export const useIsEditOpen   = () => useProfileStore((s) => s.isEditOpen);
export const useIsBioExpanded= () => useProfileStore((s) => s.isBioExpanded);
export const useProfileActions = () => useProfileStore((s) => ({
  setActiveTab:   s.setActiveTab,
  openEditModal:  s.openEditModal,
  closeEditModal: s.closeEditModal,
  toggleBio:      s.toggleBio,
}));
