import { useSyncExternalStore } from "react";

export const THEMES = [
  { id: "rivethub", label: "RivetHub", hint: "Emerald on near-black. The default." },
  { id: "rivethub-light", label: "RivetHub light", hint: "The same emerald on a light page." },
  { id: "everforest", label: "Everforest", hint: "Warm green on charcoal, with serif headings." },
  { id: "t3-dark", label: "T3 dark", hint: "Black with blue accents, like T3 Code." },
  { id: "t3-light", label: "T3 light", hint: "Light grey with blue accents." },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

/** A saved theme wins. Otherwise T3's appearance picks one. */
export function resolveTheme(stored: string | null, appearance: "light" | "dark" | null): ThemeId {
  return THEMES.find((theme) => theme.id === stored)?.id ?? (appearance === "light" ? "t3-light" : "t3-dark");
}

/** Upstream paints the document. Here the theme is a value, and `RivetHubAppHost` puts it on `.rh-web-root`. */
const KEY = "rivethub.theme";
const listeners = new Set<() => void>();
let appearance: "light" | "dark" | null = null;
/** Used when storage is blocked, so a choice still lasts until reload. */
let choice: string | null = null;

function storedChoice(): string | null {
  try {
    return localStorage.getItem(KEY) ?? choice;
  } catch {
    return choice;
  }
}

const currentTheme = (): ThemeId => resolveTheme(storedChoice(), appearance);

function changed(): void {
  for (const listener of listeners) listener();
}

export function setTheme(theme: ThemeId): void {
  choice = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // The choice above still applies.
  }
  changed();
}

/** T3's appearance picks the theme until the user chooses one in RivetHub's settings. */
export function setHostAppearance(next: "light" | "dark" | null): void {
  if (next === appearance) return;
  appearance = next;
  changed();
}

export function useTheme(): ThemeId {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, currentTheme);
}
