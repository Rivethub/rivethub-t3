export type Appearance = "light" | "dark";

/** `host.appearance` on T3 hosts that have it. */
export interface HostAppearance {
  readonly get: () => unknown;
  readonly onChange?: (listener: () => void) => unknown;
  readonly subscribe?: (listener: () => void) => unknown;
}

/** Accepts `"dark"` or an object that carries it, such as `{ resolved: "dark" }`. */
export function readAppearance(value: unknown): Appearance | null {
  if (value === "light" || value === "dark") return value;
  if (typeof value !== "object" || value === null) return null;
  for (const key of ["resolvedTheme", "resolved", "appearance", "colorScheme", "mode", "theme"]) {
    const item: unknown = Reflect.get(value, key);
    if (item === "light" || item === "dark") return item;
  }
  return null;
}

/**
 * Reports T3's light or dark appearance now and after each change. A host without `host.appearance` still
 * sets `color-scheme`, which the page inherits, so that is read from the element around the app.
 */
export function followAppearance(
  host: HostAppearance | undefined,
  element: HTMLElement,
  report: (appearance: Appearance | null) => void,
): () => void {
  const inherited = () => {
    const schemes = getComputedStyle(element.parentElement ?? element).colorScheme.split(" ");
    const dark = schemes.includes("dark");
    if (dark !== schemes.includes("light")) return dark ? "dark" : "light";
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  };
  const update = () => report(readAppearance(host?.get()) ?? inherited());
  update();
  const watch = host?.onChange ?? host?.subscribe;
  if (host && watch) {
    const stop = watch.call(host, update);
    return typeof stop === "function" ? () => void stop() : () => {};
  }
  const media = matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
