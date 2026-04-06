"use client";

import {
  formatForDisplay,
  type HotkeyCallback,
  type RegisterableHotkey,
  type UseHotkeyOptions,
  useHotkeys,
} from "@tanstack/react-hotkeys";
import { useMemo } from "react";

export interface AppHotkeyDefinition {
  id: string;
  hotkey: RegisterableHotkey;
  callback: HotkeyCallback;
  description?: string;
  allowInInput?: boolean;
  options?: UseHotkeyOptions;
}

export interface AppHotkeyDisplay {
  id: string;
  hotkey: RegisterableHotkey;
  description?: string;
  displayHotkey: string;
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  return Boolean(
    target.closest(
      "input, textarea, select, [contenteditable='true'], [role='textbox']",
    ),
  );
}

export function useAppHotkeys(
  definitions: AppHotkeyDefinition[],
  commonOptions: UseHotkeyOptions = {},
) {
  useHotkeys(
    definitions.map(({ allowInInput, callback, hotkey, options }) => ({
      hotkey,
      callback: (event, context) => {
        if (!allowInInput && isEditableTarget(event.target)) {
          return;
        }

        callback(event, context);
      },
      options,
    })),
    commonOptions,
  );

  return useMemo<AppHotkeyDisplay[]>(
    () =>
      definitions.map(({ description, hotkey, id }) => ({
        id,
        hotkey,
        description,
        displayHotkey: formatForDisplay(hotkey),
      })),
    [definitions],
  );
}
