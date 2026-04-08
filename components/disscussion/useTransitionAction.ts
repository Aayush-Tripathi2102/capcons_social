"use client";

import { useCallback, useTransition } from "react";

export function useTransitionAction() {
  const [isPending, startTransition] = useTransition();

  const run = useCallback(
    <T,>(action: () => Promise<T> | T) =>
      new Promise<T>((resolve, reject) => {
        startTransition(async () => {
          try {
            resolve(await action());
          } catch (error) {
            reject(error);
          }
        });
      }),
    [startTransition],
  );

  return { isPending, run };
}
