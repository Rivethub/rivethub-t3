import type { FetchLike } from "@rivethub/client";
import type { RhRequestInput, RhRequestResponse } from "../../core/rpc/contract.ts";
import { parseRhRpcError } from "../../core/rpc/errors.ts";

const BODYLESS = new Set([204, 205, 304]);

/**
 * A `fetch` for `@rivethub/client` that goes through T3's server.
 *
 * A failed call becomes HTTP 503 instead of a rejection. The client answers a network failure with its
 * sample world, and made-up memory must never appear in T3.
 */
export function createRpcFetch(
  request: (input: RhRequestInput) => Promise<RhRequestResponse>,
  onUnreachable: () => void = () => {},
): FetchLike {
  return async (path, init = {}) => {
    const { signal } = init;
    signal?.throwIfAborted();
    const answer = request({
      method: (init.method ?? "GET") as RhRequestInput["method"],
      path,
      ...(typeof init.body === "string" ? { body: init.body } : {}),
    }).then(
      ({ status, headers, body }) => new Response(BODYLESS.has(status) ? null : body, { status, headers: { ...headers } }),
      (error: unknown) => {
        const { code, message } = parseRhRpcError(error);
        if (code === "RH_BAD_REQUEST") return Response.json({ error: message, code }, { status: 400 });
        onUnreachable();
        return Response.json({ error: message, code }, { status: 503 });
      },
    );
    if (!signal) return answer;
    let abort = () => {};
    const aborted = new Promise<never>((_, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
    });
    return Promise.race([answer, aborted]).finally(() => signal.removeEventListener("abort", abort));
  };
}
