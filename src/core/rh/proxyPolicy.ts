import { RhRpcError } from "../rpc/errors";

/**
 * The API families the vendored RivetHub web client calls. Everything else stays unreachable from the
 * browser: `auth` hands out sessions and tokens, and the node also serves terminals, plugins and devices.
 * A test checks this list against the vendored client after each sync.
 */
const FAMILIES = new Set([
  "account", "capture", "changes", "entities", "harness-sessions", "harnesses", "hubs", "me",
  "memory", "review", "sessions", "share", "today", "topics",
]);

function refuse(): never {
  throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "This RivetHub API path is not available to the plugin page." });
}

/** Decodes until nothing changes, so a doubly encoded segment cannot read differently on the node. */
function decodeFully(path: string): string {
  let current = path;
  for (let round = 0; round < 4; round += 1) {
    let next: string;
    try {
      next = decodeURIComponent(current);
    } catch {
      return current;
    }
    if (next === current) return current;
    current = next;
  }
  return refuse();
}

export interface ProxyTarget {
  readonly target: string;
  readonly timeoutMs: number;
}

export function checkProxyPath(path: string): ProxyTarget {
  const match = /^\/api\/([a-z-]+)((?:\/[A-Za-z0-9._~!$&'()*+,;=:@%-]+)*)(\?[A-Za-z0-9._~!$&'()*+,;=:@%/?-]*)?$/.exec(path);
  if (!match || !FAMILIES.has(match[1] ?? "")) return refuse();
  const decoded = decodeFully(match[2] ?? "");
  if (/[\\\0-\x1f\x7f]/.test(decoded) || decoded.split("/").some((segment) => segment === "." || segment === "..")) return refuse();
  // Share routes upload, download and scan bundles. The web client waits longer than either limit.
  return { target: path, timeoutMs: match[1] === "share" ? 120_000 : 30_000 };
}
