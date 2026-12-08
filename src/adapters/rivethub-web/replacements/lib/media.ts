import { useSyncExternalStore } from "react";

/** The page shares the window with T3's sidebar, so the layout follows the width of `.rh-web-root`. */
let width = Number.POSITIVE_INFINITY;
const listeners = new Set<() => void>();

export function setContainerWidth(next: number): void {
  // A hidden page measures 0. Keep the last layout until it shows again.
  if (next === width || next === 0) return;
  width = next;
  for (const listener of listeners) listener();
}

function useWidth(matches: () => boolean): boolean {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, matches);
}

export const useIsPhone = () => useWidth(() => width < 768);
export const useIsWide = () => useWidth(() => width >= 1024);
