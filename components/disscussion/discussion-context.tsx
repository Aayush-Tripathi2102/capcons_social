"use client";

import { createContext, useContext } from "react";

import type { DiscussionContextValue } from "./types";

export const DiscussionContext = createContext<DiscussionContextValue | null>(
  null,
);

export function useDiscussion() {
  const context = useContext(DiscussionContext);

  if (!context) {
    throw new Error("useDiscussion must be used within <Discussion>");
  }

  return context;
}
