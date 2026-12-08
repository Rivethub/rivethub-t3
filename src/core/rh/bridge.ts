import { createHash, randomBytes, timingSafeEqual, X509Certificate } from "node:crypto";
import { constants } from "node:fs";
import { open, readFile } from "node:fs/promises";
import { Agent, request } from "node:https";
import type { IncomingHttpHeaders } from "node:http";
import { join } from "node:path";
import { checkServerIdentity } from "node:tls";
import type { ConfirmActionResult, NodeStatus, PrepareActionResult, RhRequestInput, RhRequestResponse, StepUpAction } from "../rpc/contract";
import { RhRpcError, type RhRpcErrorCode } from "../rpc/errors";
import { NodeLifecycle, record, string } from "./nodeLifecycle";
import { checkProxyPath } from "./proxyPolicy";

const TTL_MS = 60_000;
const MAX_PENDING_ACTIONS = 1_024;
const MAX_RESPONSE_BYTES = 32 * 1024 * 1024;
const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
const TLS_ERROR_CODES = new Set([
  "CERT_HAS_EXPIRED", "CERT_NOT_YET_VALID", "DEPTH_ZERO_SELF_SIGNED_CERT",
  "ERR_TLS_CERT_ALTNAME_INVALID", "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_GET_ISSUER_CERT",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "CERT_UNTRUSTED",
]);

export interface CallerPrincipal {
  readonly principalId?: string;
  readonly connectionId?: string;
}

type Lifecycle = Pick<NodeLifecycle, "getNodeStatus" | "nodeDir" | "tokenPath">;
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Query = Readonly<Record<string, string | number | boolean | undefined>>;

interface RequestOptions {
  readonly method?: Method;
  readonly body?: unknown;
  readonly query?: Query;
  readonly timeoutMs?: number;
}

interface WireRequest {
  readonly method?: Method;
  /** Path and query, already encoded. */
  readonly target: string;
  readonly payload?: string;
  readonly timeoutMs?: number;
}

interface BridgeOptions {
  readonly lifecycle?: Lifecycle;
  readonly now?: () => number;
  /** Tests can use a different port on an ephemeral loopback server. */
  readonly testLoopbackOrigin?: string;
}

interface Response {
  readonly status: number;
  readonly headers: IncomingHttpHeaders;
  readonly text: string;
}

interface Connection {
  readonly url: URL;
  readonly agent: Agent;
  readonly key: string;
  session?: Session;
  login?: Promise<Session>;
}

interface Session {
  readonly cookie: string;
  readonly csrf: string;
}

interface ActionBinding {
  readonly action: StepUpAction;
  readonly paramsHash: string;
  readonly principalId: string;
  readonly expires: number;
}

function encodePathSegment(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (char) =>
    `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}
export { encodePathSegment };

function validateOrigin(origin: string): URL {
  const match = /^https:\/\/(localhost|127\.0\.0\.1|\[::1\]):([0-9]+)\/?$/i.exec(origin);
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 65_535) {
    throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "RivetHub must use an HTTPS origin on localhost, 127.0.0.1, or [::1] with an explicit port." });
  }
  return new URL(origin);
}

function tlsMismatch(): RhRpcError {
  return new RhRpcError({ code: "RH_TLS_PIN_MISMATCH", message: "The RivetHub node certificate does not match the trusted local certificate." });
}

function equalFingerprint(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

function fingerprint(value: string): Buffer {
  const hex = value.replace(/:/g, "");
  if (!/^[a-f\d]{64}$/i.test(hex)) throw tlsMismatch();
  return Buffer.from(hex, "hex");
}

function authError(): RhRpcError {
  return new RhRpcError({ code: "RH_AUTH_FAILED", message: "Could not authenticate with the local RivetHub node.", recoverable: true });
}

export async function readOwnerToken(path: string): Promise<string> {
  try {
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
    try {
      const info = await file.stat();
      if (
        !info.isFile() ||
        (typeof process.getuid === "function" && info.uid !== process.getuid()) ||
        (info.mode & 0o077) !== 0 ||
        info.size > 4096
      ) {
        throw authError();
      }
      const token = (await file.readFile("utf8")).trim();
      if (!/^[A-Za-z0-9_-]+$/.test(token)) throw authError();
      return token;
    } finally {
      await file.close();
    }
  } catch {
    throw authError();
  }
}

function parseResponse(response: Response): unknown {
  if (response.text === "") return undefined;
  try {
    return JSON.parse(response.text);
  } catch {
    throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "RivetHub returned an invalid JSON response." });
  }
}

function csrfFailure(response: Response): boolean {
  if (response.status !== 403) return false;
  try {
    const body = record(JSON.parse(response.text));
    return [body.code, body.reason, body.error, body.message].some((value) => typeof value === "string" && /csrf/i.test(value));
  } catch {
    return /csrf/i.test(response.text);
  }
}

/** The node is up but one route is slow, which is not the same as being offline. */
export class RhTimeoutError extends RhRpcError {
  constructor() {
    super({ code: "RH_UPSTREAM_ERROR", message: "The RivetHub node did not answer in time.", recoverable: true });
  }
}

function needsFreshLogin(response: Response): boolean {
  if (response.status !== 401) return false;
  try {
    return record(JSON.parse(response.text)).error === "reauth_required";
  } catch {
    return false;
  }
}

export class RhHttpError extends RhRpcError {
  readonly status: number;
  readonly missingRoute: boolean;
  readonly reason: string | null;

  constructor(response: Pick<Response, "status" | "text">) {
    const status = response.status;
    const code: RhRpcErrorCode = status === 401 ? "RH_AUTH_FAILED"
      : status === 403 ? "RH_PERMISSION_DENIED"
      : status === 404 || status === 405 ? "RH_NOT_FOUND"
      : status === 400 || status === 422 ? "RH_BAD_REQUEST"
      : "RH_UPSTREAM_ERROR";
    super({ code, message: `The RivetHub node rejected the request (HTTP ${status}).`, recoverable: status === 401 || status >= 500 });
    this.status = status;
    try {
      const reason = string(record(JSON.parse(response.text)).reason);
      this.reason = reason && /^[a-z_]{1,64}$/.test(reason) ? reason : null;
    } catch {
      this.reason = null;
    }
    this.missingRoute = status === 405 || (status === 404 && response.text.trim() === "not found");
  }
}

export function isMissingRoute(error: unknown): boolean {
  return error instanceof RhHttpError && error.missingRoute;
}

function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([key, item]) => [key, canonicalValue(item)]));
}

function hashParams(params: unknown): string {
  try {
    return createHash("sha256").update(JSON.stringify(canonicalValue(params))).digest("hex");
  } catch {
    throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "Confirmation parameters must be valid JSON." });
  }
}

function stepUpRequired(): RhRpcError {
  return new RhRpcError({ code: "RH_STEP_UP_REQUIRED", message: "Confirm this action again to continue.", recoverable: true });
}

export class RhBridge {
  readonly #lifecycle: Lifecycle;
  readonly #now: () => number;
  readonly #testOrigin?: URL;
  readonly #challenges = new Map<string, ActionBinding>();
  readonly #tokens = new Map<string, ActionBinding>();
  #connection?: Connection;
  #connecting?: Promise<Connection>;
  #status?: { value: NodeStatus; expires: number };
  #disposed = false;

  constructor(options: BridgeOptions = {}) {
    this.#lifecycle = options.lifecycle ?? new NodeLifecycle();
    this.#now = options.now ?? Date.now;
    this.#testOrigin = options.testLoopbackOrigin ? validateOrigin(options.testLoopbackOrigin) : undefined;
  }

  #assertOpen(): void {
    if (this.#disposed) throw new RhRpcError({ code: "RH_OFFLINE", message: "The RivetHub bridge has closed." });
  }

  async #loadConnection(): Promise<Connection> {
    const cached = this.#status;
    const status = cached && cached.expires > this.#now() ? cached.value : await this.#lifecycle.getNodeStatus();
    this.#assertOpen();
    if (!status.supported) throw new RhRpcError({ code: "RH_UNSUPPORTED_PLATFORM", message: "RivetHub local nodes are unavailable on this platform." });
    if (!status.installed) throw new RhRpcError({ code: "RH_NOT_INSTALLED", message: "The RivetHub CLI is missing." });
    if (!status.running || (!status.origin && !this.#testOrigin)) {
      throw new RhRpcError({ code: "RH_OFFLINE", message: "The RivetHub local node is offline.", recoverable: true });
    }
    const url = this.#testOrigin ?? validateOrigin(status.origin ?? "");
    this.#status = { value: status, expires: cached?.value === status ? cached.expires : this.#now() + 5_000 };
    const certPath = status.tls?.cert ?? join(this.#lifecycle.nodeDir, "tls", "holder.cert.pem");
    const caPath = status.tls?.ca;
    const [holderPem, caPem] = await Promise.all([
      readFile(certPath, "utf8"),
      caPath ? readFile(caPath, "utf8") : Promise.resolve(undefined),
    ]).catch(() => { throw tlsMismatch(); });
    this.#assertOpen();
    let pin: Buffer;
    try {
      pin = fingerprint(new X509Certificate(holderPem).fingerprint256);
      const reported = status.tls?.sha256;
      if (reported && !equalFingerprint(pin, fingerprint(reported))) throw tlsMismatch();
    } catch {
      throw tlsMismatch();
    }
    const key = createHash("sha256").update(url.origin).update(holderPem).update(caPem ?? "").digest("hex");
    if (this.#connection?.key === key) return this.#connection;
    if (this.#connection) this.#closeConnection(this.#connection);
    const agent = new Agent({
      keepAlive: true,
      maxSockets: 8,
      maxCachedSessions: 0,
      ca: caPem ? [caPem, holderPem] : [holderPem],
      allowPartialTrustChain: true,
      rejectUnauthorized: true,
      checkServerIdentity: (_hostname, certificate) => {
        const actual = createHash("sha256").update(certificate.raw).digest();
        return equalFingerprint(pin, actual)
          ? checkServerIdentity(url.hostname.replace(/^\[|\]$/g, ""), certificate)
          : tlsMismatch();
      },
    });
    this.#connection = { url, agent, key };
    return this.#connection;
  }

  #connect(): Promise<Connection> {
    this.#assertOpen();
    return this.#connecting ??= this.#loadConnection().finally(() => { this.#connecting = undefined; });
  }

  #fetch(connection: Connection, { method = "GET", target, payload, timeoutMs = 30_000 }: WireRequest, headers: Record<string, string>): Promise<Response> {
    this.#assertOpen();
    const { url, agent } = connection;
    const signal = AbortSignal.timeout(timeoutMs);
    return new Promise<Response>((resolve, reject) => {
      const req = request({
        agent,
        hostname: url.hostname === "localhost" ? "127.0.0.1" : url.hostname.replace(/^\[|\]$/g, ""),
        servername: url.hostname === "localhost" ? "localhost" : "",
        port: url.port || 443,
        path: target,
        method,
        signal,
        headers: {
          host: url.host,
          origin: url.origin,
          accept: "application/json",
          ...(payload === undefined ? {} : { "content-type": "application/json", "content-length": String(Buffer.byteLength(payload)) }),
          ...headers,
        },
      }, (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_RESPONSE_BYTES) {
            req.destroy(new RhRpcError({ code: "RH_UPSTREAM_ERROR", message: "The RivetHub response exceeded the bridge size limit." }));
          } else {
            chunks.push(chunk);
          }
        });
        res.on("error", reject);
        res.on("end", () => resolve({
          status: res.statusCode ?? 500,
          headers: res.headers,
          text: Buffer.concat(chunks).toString("utf8"),
        }));
      });
      req.on("error", reject);
      req.end(payload);
    }).catch((error: unknown) => {
      if (error instanceof RhRpcError) throw error;
      if (signal.aborted) throw new RhTimeoutError();
      const code = error && typeof error === "object" && "code" in error ? error.code : null;
      if (typeof code === "string" && (TLS_ERROR_CODES.has(code) || code.startsWith("ERR_TLS_CERT_"))) throw tlsMismatch();
      this.#status = undefined;
      throw new RhRpcError({ code: "RH_OFFLINE", message: "Could not reach the local RivetHub node.", recoverable: true });
    });
  }

  async #authenticate(connection: Connection): Promise<Session> {
    const token = await readOwnerToken(this.#lifecycle.tokenPath);
    const loginCode = await this.#fetch(connection, { method: "POST", target: "/api/auth/login-codes" }, { authorization: `Bearer ${token}` });
    if (loginCode.status < 200 || loginCode.status >= 300) throw authError();
    const code = string(record(parseResponse(loginCode)).code);
    if (!code || !/^[A-Za-z0-9_-]+$/.test(code)) throw authError();
    const response = await this.#fetch(connection, { method: "POST", target: "/api/auth/session", payload: JSON.stringify({ code }) }, {});
    if (response.status < 200 || response.status >= 300) throw authError();
    const csrf = string(record(parseResponse(response)).csrf);
    const cookie = response.headers["set-cookie"]?.map((value) => value.split(";")[0])
      .find((value) => value && /^(?:__Host-)?rh_session=[!-~]+$/.test(value));
    if (!csrf || !/^[A-Za-z0-9_-]+$/.test(csrf) || !cookie) throw authError();
    this.#assertOpen();
    if (this.#connection !== connection) throw authError();
    return connection.session = { cookie, csrf };
  }

  #getSession(connection: Connection, rejected?: Session): Promise<Session> {
    if (rejected && connection.session === rejected) connection.session = undefined;
    if (connection.session) return Promise.resolve(connection.session);
    return connection.login ??= this.#authenticate(connection).finally(() => { connection.login = undefined; });
  }

  async request(path: string, options: RequestOptions = {}): Promise<unknown> {
    if (!/^\/api\/[A-Za-z0-9_%./:-]*$/.test(path) || /(?:^|\/)\.{1,2}(?:\/|$)/.test(path)) {
      throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "Invalid RivetHub API path." });
    }
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined) params.set(key, String(value));
    }
    const response = await this.#exchange({
      method: options.method,
      target: params.size ? `${path}?${params.toString()}` : path,
      payload: options.body === undefined ? undefined : JSON.stringify(options.body),
      timeoutMs: options.timeoutMs,
    });
    if (response.status < 200 || response.status >= 300) throw new RhHttpError(response);
    return parseResponse(response);
  }

  async #exchange(wire: WireRequest, passThrough: (response: Response) => boolean = () => false): Promise<Response> {
    const connection = await this.#connect();
    const send = (session: Session) => this.#fetch(connection, wire, { cookie: session.cookie, "x-rh-csrf": session.csrf });
    const rejected = (response: Response) => !passThrough(response) && (response.status === 401 || csrfFailure(response));
    const session = await this.#getSession(connection);
    let response = await send(session);
    if (rejected(response)) {
      const refreshed = await this.#getSession(connection, session);
      response = await send(refreshed);
      if (rejected(response) && connection.session === refreshed) connection.session = undefined;
    }
    return response;
  }

  /**
   * Relays one request from the RivetHub web app and keeps the node's status code. A `reauth_required`
   * answer reaches the app, which asks for `forceRelogin` itself. No cookie, CSRF or auth header is returned.
   */
  async rawRequest({ method, path, body }: RhRequestInput): Promise<RhRequestResponse> {
    const { target, timeoutMs } = checkProxyPath(path);
    if (body !== undefined && Buffer.byteLength(body) > MAX_REQUEST_BYTES) {
      throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "The request is too large for the RivetHub bridge." });
    }
    const response = await this.#exchange({ method, target, payload: body, timeoutMs }, needsFreshLogin);
    const contentType = response.headers["content-type"];
    const retryAfter = response.headers["retry-after"];
    return {
      status: response.status,
      headers: {
        ...(contentType ? { "content-type": contentType } : {}),
        ...(retryAfter ? { "retry-after": retryAfter } : {}),
      },
      body: response.text,
    };
  }

  /** Replaces the node session with a new one, for routes that need a recent sign-in. */
  async forceRelogin(): Promise<void> {
    const connection = await this.#connect();
    await this.#getSession(connection, connection.session);
  }

  #prune(now: number): void {
    for (const entries of [this.#challenges, this.#tokens]) {
      for (const [key, value] of entries) if (value.expires <= now) entries.delete(key);
    }
  }

  #callerBindingKey(caller: CallerPrincipal): string {
    if (!caller.principalId) {
      throw new RhRpcError({ code: "RH_PERMISSION_DENIED", message: "Confirmation requires an authenticated owner." });
    }
    return `${caller.principalId}\0${caller.connectionId ?? ""}`;
  }

  prepareAction(action: StepUpAction, summary: string, params: unknown, caller: CallerPrincipal): PrepareActionResult {
    this.#assertOpen();
    const bindingKey = this.#callerBindingKey(caller);
    const now = this.#now();
    this.#prune(now);
    if (this.#challenges.size >= MAX_PENDING_ACTIONS) {
      throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "Too many pending confirmations." });
    }
    const challengeId = randomBytes(24).toString("base64url");
    const paramsHash = hashParams(params);
    const expires = now + TTL_MS;
    this.#challenges.set(challengeId, { action, paramsHash, principalId: bindingKey, expires });
    return { challengeId, action, summary, paramsHash, expiresAt: new Date(expires).toISOString() };
  }

  confirmAction(challengeId: string, approved: boolean, caller: CallerPrincipal): ConfirmActionResult {
    this.#assertOpen();
    const now = this.#now();
    this.#prune(now);
    const bindingKey = this.#callerBindingKey(caller);
    const challenge = this.#challenges.get(challengeId);
    if (!challenge || challenge.principalId !== bindingKey) throw stepUpRequired();
    this.#challenges.delete(challengeId);
    if (!approved) throw new RhRpcError({ code: "RH_PERMISSION_DENIED", message: "The owner declined this action." });
    if (this.#tokens.size >= MAX_PENDING_ACTIONS) {
      throw new RhRpcError({ code: "RH_BAD_REQUEST", message: "Too many pending confirmations." });
    }
    const confirmToken = randomBytes(32).toString("base64url");
    const expires = now + TTL_MS;
    this.#tokens.set(confirmToken, { ...challenge, expires });
    return { confirmToken, expiresAt: new Date(expires).toISOString() };
  }

  consumeStepUp(confirmToken: string | undefined, action: StepUpAction, params: unknown, caller: CallerPrincipal): void {
    this.#assertOpen();
    this.#prune(this.#now());
    const bindingKey = caller.principalId ? `${caller.principalId}\0${caller.connectionId ?? ""}` : "";
    const binding = this.#tokens.get(confirmToken ?? "");
    if (!binding || !confirmToken || !bindingKey || binding.principalId !== bindingKey
      || binding.action !== action || binding.paramsHash !== hashParams(params)) throw stepUpRequired();
    this.#tokens.delete(confirmToken);
  }

  #closeConnection(connection: Connection): void {
    connection.agent.destroy();
    connection.session = undefined;
    connection.login = undefined;
  }

  dispose(): void {
    this.#disposed = true;
    if (this.#connection) this.#closeConnection(this.#connection);
    this.#connection = undefined;
    this.#status = undefined;
    this.#challenges.clear();
    this.#tokens.clear();
  }
}
