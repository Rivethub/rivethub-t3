import type { RivetHubDesktop } from "@rivethub/contracts";

/** Upstream reads `window.rivethub`. The plugin sets its bridge here, so no global is needed. */
let bridge: RivetHubDesktop | null = null;

export function setDesktopBridge(next: RivetHubDesktop | null): void {
  bridge = next;
}

export function desktopBridge(): RivetHubDesktop | null {
  return bridge;
}
