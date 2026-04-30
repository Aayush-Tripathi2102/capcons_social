// app/social/_components/hooks/useDebounceHook.ts
import { useCallback, useRef, useState } from "react";

/**
 * Debounce hook — no useEffect required.
 *
 * Returns [debouncedValue, setValue].
 * Call `setValue` on every raw input change; `debouncedValue` only updates
 * after `delay` ms of silence.
 *
 * @example
 * const [debouncedSearch, setDebouncedSearch] = useDebounce("", 500);
 * <input onChange={(e) => setDebouncedSearch(e.target.value)} />
 */
export function useDebounce<T>(
  initialValue: T,
  delay: number = 500,
): [T, (value: T) => void] {
  const [debouncedValue, setDebouncedValue] = useState<T>(initialValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setValue = useCallback(
    (value: T) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setDebouncedValue(value), delay);
    },
    [delay],
  );

  return [debouncedValue, setValue];
}
