/**
 * Replaces TanStack Router's scroll restoration. The original writes the session storage key that T3's own
 * router uses, listens to every scroll in the window and moves elements outside the plugin page.
 */
export const storageKey = "";
export const setupScrollRestoration = (): void => {};
export const getElementScrollRestorationEntry = (): undefined => undefined;
export const defaultGetScrollRestorationKey = (location: { readonly href: string }): string => location.href;
