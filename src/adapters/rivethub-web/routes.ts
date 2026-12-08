import type { MemoryTarget } from "../../core/ui/rpcClient.ts";

const SHARE_CREDENTIAL = /(?:rhb1:|rh_share_|rh_key_|rhtok_|rivethub:[^/\s]+#)/i;

/** TanStack Router and T3 parse each search value as JSON, so text such as `123` needs quotes to stay text. */
export function searchValue(value: string): string {
  try {
    JSON.parse(value);
    return JSON.stringify(value);
  } catch {
    return value;
  }
}

const query = (key: string, value: string | undefined) => (value ? `?${key}=${encodeURIComponent(searchValue(value))}` : "");

/** The RivetHub page for a link, slash command or panel button. */
export function appRouteFor(target: MemoryTarget): string {
  if (target.overlay === "send") return `/share${query("session", target.sessionId)}`;
  if (target.overlay === "receive") return "/receive";
  if (target.sessionId) return `/sessions/${encodeURIComponent(target.sessionId)}`;
  if (target.topicId) return `/topics/${encodeURIComponent(target.topicId)}`;
  if (target.entityId) return `/entities/${encodeURIComponent(target.entityId)}`;
  switch (target.tab) {
    case "search":
      return `/search${query("q", target.query)}`;
    case "library":
      return `/${target.section ?? "sessions"}`;
    case "shared":
      return "/shared";
    case "settings":
      return "/settings/connections";
    default:
      return "/";
  }
}

/** A RivetHub route that is safe to keep in T3's address, or null. Drops the hash, and any search that holds a share code. */
export function safeAppRoute(value: unknown): string | null {
  if (typeof value !== "string" || !/^\/(?![/\\])/.test(value) || value.length > 2_048) return null;
  const route = value.replace(/#.*$/s, "");
  let decoded = route;
  try {
    decoded = decodeURIComponent(route.replaceAll("+", " "));
  } catch {
    return null;
  }
  if (!SHARE_CREDENTIAL.test(decoded)) return route;
  const pathname = route.split("?")[0]!;
  return SHARE_CREDENTIAL.test(decodeURIComponent(pathname)) ? null : pathname;
}

/** Merges an in-app route into T3's extension path without clobbering existing query params such as `?machine=`. */
export function appRoutePath(basePath: string, route: string): string {
  const [pathname = "", search] = basePath.split("?");
  const params = new URLSearchParams(search);
  params.set("at", searchValue(route));
  return `${pathname}?${params.toString()}`;
}
