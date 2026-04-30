// app/social/_components/hooks/useDebounceHook.ts
import { useCallback, useRef, useState } from "react";

/**
 * Debounce hook — no useEffect required.
 *
 * Returns [debouncedValue, setValue].
 * Call `setValue` on every raw input change; `debouncedValue` only updates
 * after `delay` ms of silence.
 *
 * Pass an optional `onSettle` callback to `setValue` — it fires when the value settles.
 *
 * @example
 * const [debouncedSearch, setDebouncedSearch] = useDebounce("", 500);
 * <input onChange={(e) => setDebouncedSearch(e.target.value)} />
 *
 * // With onSettle callback:
 * setDebouncedSearch(value, (settled) => console.log(settled));
 */
export function useDebounce<T>(
  initialValue: T,
  delay: number = 500,
): [T, (value: T, onSettle?: (value: T) => void) => void] {
  const [debouncedValue, setDebouncedValue] = useState<T>(initialValue);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setValue = useCallback(
    (value: T, onSettle?: (value: T) => void) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setDebouncedValue(value);
        onSettle?.(value);
      }, delay);
    },
    [delay],
  );

  return [debouncedValue, setValue];
}
