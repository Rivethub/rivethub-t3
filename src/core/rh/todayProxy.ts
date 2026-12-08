import type { RhRequestInput, RhRequestResponse } from "../rpc/contract";
import { RhHttpError, RhTimeoutError, type RhBridge } from "./bridge";
import { record, string } from "./nodeLifecycle";
import { SlowRoute } from "./slowRoute";

type Raw = Pick<RhBridge, "rawRequest">;

const json = (status: number, value: unknown): RhRequestResponse => ({
  status,
  headers: { "content-type": "application/json" },
  body: JSON.stringify(value),
});

function localDay(value: Date): string {
  const part = (number: number) => String(number).padStart(2, "0");
  return `${value.getFullYear()}-${part(value.getMonth() + 1)}-${part(value.getDate())}`;
}

/** Today's sessions in the node's digest format. The page says that the digest itself is missing. */
async function sessionsOnlyDigest(bridge: Raw): Promise<RhRequestResponse | null> {
  const page = await bridge.rawRequest({ method: "GET", path: "/api/sessions?limit=50" });
  if (page.status !== 200) return null;
  const items = record(JSON.parse(page.body)).items;
  if (!Array.isArray(items)) return null;
  const today = localDay(new Date());
  const sessions = items.filter((item) => {
    const row = record(item);
    const last = string(row.endedAt, row.startedAt);
    return last !== null && row.trashed !== true && localDay(new Date(last)) === today;
  });
  return json(200, {
    date: today,
    headline: sessions.length ? "Today's sessions" : "No sessions yet today",
    summary: "The local node could not build today's digest, so this page lists sessions only.",
    needsYou: [],
    reviewCount: 0,
    entries: sessions.map((session) => ({ session, changes: [] })),
    activityByDay: [],
    recentlyUpdated: [],
    freshness: "live",
  });
}

/**
 * Relays the web app's requests. A timeout becomes HTTP 504, because the web client answers a network
 * failure with sample data. Today's digest falls back to a list of sessions when the node cannot build it.
 */
export function createTodayProxy(bridge: Raw): (input: RhRequestInput) => Promise<RhRequestResponse> {
  const today = new SlowRoute<RhRequestResponse>();
  const relay = async (input: RhRequestInput) => {
    try {
      return await bridge.rawRequest(input);
    } catch (error) {
      if (error instanceof RhTimeoutError) return json(504, { error: "The RivetHub node did not answer in time." });
      throw error;
    }
  };
  return async (input) => {
    if (input.method !== "GET" || (input.path !== "/api/today" && input.path !== `/api/today?date=${localDay(new Date())}`)) {
      return relay(input);
    }
    try {
      return await today.read(async () => {
        const response = await bridge.rawRequest({ method: "GET", path: "/api/today" });
        if (response.status >= 500) throw new RhHttpError({ status: response.status, text: response.body });
        return response;
      });
    } catch (error) {
      const status = error instanceof RhTimeoutError ? 504 : error instanceof RhHttpError ? error.status : null;
      if (status === null) throw error;
      const fallback = await sessionsOnlyDigest(bridge).catch(() => null);
      return fallback ?? json(status, { error: "The local node could not build today's digest." });
    }
  };
}
