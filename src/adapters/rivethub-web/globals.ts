/**
 * The build swaps these in for `window.addEventListener`, `window.removeEventListener` and
 * `window.sessionStorage` in the web bundle (see scripts/rivethub-web.mjs).
 */
const wrapped = new WeakMap<object, EventListener>();

/** True for a key press in the page, or with nothing focused, that T3 has not already used. */
export function isPluginKeyEvent(event: Event): boolean {
  if (event.defaultPrevented) return false;
  const { target } = event;
  if (target === window || target === document || target === document.body) return true;
  return target instanceof Element && target.closest(".rh-web-root") !== null;
}

/** Upstream binds single keys such as `a` (accept) to the window, where T3's composer also types. */
export function rhAddWindowListener(type: string, listener: EventListener, options?: AddEventListenerOptions | boolean): void {
  let target = listener;
  if (type === "keydown") {
    target = wrapped.get(listener) ?? ((event) => {
      if (isPluginKeyEvent(event)) listener(event);
    });
    wrapped.set(listener, target);
  }
  globalThis.addEventListener(type, target, options);
}

export function rhRemoveWindowListener(type: string, listener: EventListener, options?: EventListenerOptions | boolean): void {
  globalThis.removeEventListener(type, (type === "keydown" && wrapped.get(listener)) || listener, options);
}

const values = new Map<string, string>();

/** Share draft ids stay in memory. */
export const rhMemoryStorage = {
  getItem: (key: string): string | null => values.get(key) ?? null,
  setItem: (key: string, value: string): void => void values.set(key, String(value)),
  removeItem: (key: string): void => void values.delete(key),
};
