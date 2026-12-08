export type RhRpcErrorCode =
  | "RH_NOT_INSTALLED"
  | "RH_OFFLINE"
  | "RH_TLS_PIN_MISMATCH"
  | "RH_AUTH_FAILED"
  | "RH_PERMISSION_DENIED"
  | "RH_STEP_UP_REQUIRED"
  | "RH_NOT_FOUND"
  | "RH_BAD_REQUEST"
  | "RH_UNSUPPORTED_PLATFORM"
  | "RH_UPSTREAM_ERROR";

export interface RhRpcErrorPayload {
  readonly code: RhRpcErrorCode;
  readonly message: string;
  readonly detail?: string;
  readonly recoverable?: boolean;
  readonly retryAfterMs?: number;
}

export class RhRpcError extends Error {
  readonly code: RhRpcErrorCode;
  readonly detail?: string;
  readonly recoverable: boolean;
  readonly retryAfterMs?: number;

  constructor(payload: RhRpcErrorPayload) {
    super(`[${payload.code}] ${payload.message}`);
    this.name = "RhRpcError";
    this.code = payload.code;
    this.detail = payload.detail;
    this.recoverable = payload.recoverable ?? false;
    this.retryAfterMs = payload.retryAfterMs;
  }

  toPayload(): RhRpcErrorPayload {
    return {
      code: this.code,
      message: this.message.replace(/^\[[A-Z0-9_]+\]\s*/, ""),
      ...(this.detail === undefined ? {} : { detail: this.detail }),
      recoverable: this.recoverable,
      ...(this.retryAfterMs === undefined ? {} : { retryAfterMs: this.retryAfterMs }),
    };
  }
}

const PREFIX_PATTERN = /\[(RH_[A-Z0-9_]+)\]\s*([^\r\n]*)/;

export function parseRhRpcError(error: unknown): RhRpcErrorPayload {
  if (error instanceof RhRpcError) {
    return error.toPayload();
  }
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error);

  const match = PREFIX_PATTERN.exec(rawMessage.trim());
  if (match && match[1]) {
    return {
      code: match[1] as RhRpcErrorCode,
      message: match[2] || rawMessage,
      recoverable:
        match[1] === "RH_OFFLINE" ||
        match[1] === "RH_AUTH_FAILED" ||
        match[1] === "RH_STEP_UP_REQUIRED",
    };
  }

  return {
    code: "RH_UPSTREAM_ERROR",
    message: rawMessage || "Unknown RivetHub error.",
    recoverable: false,
  };
}

/** Strip bearer tokens, session cookies, and share codes from diagnostic text. */
export function redactSensitiveText(text: string): string {
  return text
    .replace(/Authorization:\s*Bearer\s+\S+/gi, "Authorization: Bearer [REDACTED]")
    .replace(/(local-owner\.token[^\s]*\s*[:=]\s*)[A-Za-z0-9_-]{8,}/gi, "$1[REDACTED]")
    .replace(/(Cookie:\s*[^\r\n;]+)/gi, "Cookie: [REDACTED]")
    .replace(/(X-RH-CSRF:\s*)\S+/gi, "$1[REDACTED]")
    .replace(/\b(rh_share_|rh_key_|rhtok_)[A-Za-z0-9._-]{8,}\b/g, "$1[REDACTED]")
    .replace(/\brhb1:[^\s"'<>]+/gi, "rhb1:[REDACTED]")
    .replace(/(https?:\/\/[^\s"'<>]*\/(?:s|share)\/[^\s"'<>#]+)#[^\s"'<>]+/gi, "$1#[REDACTED]");
}
