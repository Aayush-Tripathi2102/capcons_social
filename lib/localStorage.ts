// lib/localStorage.ts
import { LocalStorageKey } from "@/config/constants";

export const localStorageService = {
  getActiveWorkspaceId: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
  },
  getActiveUserIsVerified: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_USER_IS_VERIFIED);
  },
  setActiveWorkspaceId: (id: string) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE, id);
  },
  getActiveUserId: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERID);
  },
  getActiveUserUsername: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERUSERNAME,
    );
  },
  getActiveUserUserslug: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERSLUG);
  },
  getActiveCircleSlug: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_SLUG);
  },
  setActiveUserId(userId: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERID, userId);
  },
  setActiveUserIsVerified(isVerified: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(LocalStorageKey.CURRENT_ACTIVE_USER_IS_VERIFIED, isVerified);
  },

  setActiveUserEmail(useremail: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USEREMAIL,
      useremail,
    );
  },

  setActiveUserUsername(username: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERUSERNAME,
      username,
    );
  },
  setActiveUserUserslug(userslug: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERSLUG,
      userslug,
    );
  },
  setActiveCircleSlug(slug: string) {
    if (typeof window === "undefined") return;
    localStorage.setItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_SLUG,
      slug,
    );
  },

  clearActiveUserId() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERID);
  },

  clearActiveWorkspaceId() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
  },

  getActiveUserEmail() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(
      LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USEREMAIL,
    );
  },
  /* ----------------------- CLEAR ALL ----------------------- */
  clearData() {
    if (typeof window === "undefined") return;
    localStorage.clear();
  },
};
