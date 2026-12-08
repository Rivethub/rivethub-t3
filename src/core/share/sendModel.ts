import type {
  PrepareActionResult,
  PrivacyFinding,
  SessionKeptFlags,
  ShareSendConfirmResponse,
  ShareSendPlanResponse,
  ShareSendScanResponse,
} from "../rpc/contract.ts";

export type SendStep = 1 | 2 | 3 | 4 | 5 | 6;
export type SendStepName = "target" | "sessions" | "privacy" | "review" | "confirm" | "complete";
export type SendTargetMode = "space" | "direct";

export const SEND_STEP_ORDER: readonly SendStep[] = [1, 2, 3, 4, 5, 6];

export const SEND_STEP_NAMES: Readonly<Record<SendStep, SendStepName>> = {
  1: "target",
  2: "sessions",
  3: "privacy",
  4: "review",
  5: "confirm",
  6: "complete",
};

export const SEND_STEP_LABELS: Readonly<Record<SendStep, string>> = {
  1: "Target",
  2: "Sessions",
  3: "Privacy",
  4: "Review",
  5: "Confirm",
  6: "Complete",
};

export interface SendState {
  readonly open: boolean;
  readonly step: SendStep;
  readonly serverId: string | null;
  readonly mode: SendTargetMode;
  readonly spaceId: string | null;
  readonly recipient: string;
  readonly sessionIds: readonly string[];
  readonly includeArtifacts: boolean;
  readonly label: string;
  readonly expiresInHours: number | null;
  readonly plan: ShareSendPlanResponse | null;
  readonly scan: ShareSendScanResponse | null;
  readonly keptFlags: Readonly<Record<string, readonly string[]>>;
  readonly challenge: PrepareActionResult | null;
  readonly result: ShareSendConfirmResponse | null;
  readonly error: string | null;
}

export type SendAction =
  | {
      readonly type: "OPEN";
      readonly serverId?: string | null;
      readonly mode?: SendTargetMode;
      readonly spaceId?: string | null;
      readonly recipient?: string;
      readonly sessionIds?: readonly string[];
    }
  | { readonly type: "RESET_CLOSE" }
  | { readonly type: "SET_SERVER"; readonly serverId: string | null }
  | { readonly type: "SET_MODE"; readonly mode: SendTargetMode }
  | { readonly type: "SET_SPACE"; readonly spaceId: string | null }
  | { readonly type: "SET_RECIPIENT"; readonly recipient: string }
  | { readonly type: "TOGGLE_SESSION"; readonly sessionId: string }
  | { readonly type: "SET_SESSIONS"; readonly sessionIds: readonly string[] }
  | { readonly type: "SET_INCLUDE_ARTIFACTS"; readonly includeArtifacts: boolean }
  | { readonly type: "SET_LABEL"; readonly label: string }
  | { readonly type: "SET_EXPIRY"; readonly expiresInHours: number | null }
  | {
      readonly type: "SCAN_LOADED";
      readonly scan: ShareSendScanResponse;
      readonly advance?: boolean;
    }
  | {
      readonly type: "TOGGLE_KEEP_FINDING";
      readonly sessionId: string;
      readonly findingId: string;
      readonly keep?: boolean;
    }
  | {
      readonly type: "PLAN_LOADED";
      readonly plan: ShareSendPlanResponse;
      readonly advance?: boolean;
    }
  | { readonly type: "CHALLENGE_READY"; readonly challenge: PrepareActionResult }
  | { readonly type: "SENT"; readonly result: ShareSendConfirmResponse }
  | { readonly type: "SET_ERROR"; readonly error: string | null }
  | { readonly type: "SET_STEP"; readonly step: SendStep }
  | { readonly type: "BACK" };

const EMPTY_KEPT_FLAGS: Readonly<Record<string, readonly string[]>> = Object.freeze({});

export function createInitialSendState(): SendState {
  return {
    open: false,
    step: 1,
    serverId: null,
    mode: "direct",
    spaceId: null,
    recipient: "",
    sessionIds: [],
    includeArtifacts: false,
    label: "",
    expiresInHours: null,
    plan: null,
    scan: null,
    keptFlags: EMPTY_KEPT_FLAGS,
    challenge: null,
    result: null,
    error: null,
  };
}

function dedupeNonEmpty(ids: readonly string[]): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of ids) {
    const trimmed = raw.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
  }
  return out;
}

function normalizeExpiryHours(value: number | null): number | null {
  if (value === null || !Number.isFinite(value) || value <= 0) {
    return null;
  }
  return Math.round(value);
}

function deriveInitialKeptFlags(
  findings: readonly PrivacyFinding[],
): Readonly<Record<string, readonly string[]>> {
  const grouped = new Map<string, string[]>();
  for (const finding of findings) {
    if (finding.defaultAction !== "keep") continue;
    const list = grouped.get(finding.sessionId) ?? [];
    if (!list.includes(finding.id)) {
      list.push(finding.id);
    }
    grouped.set(finding.sessionId, list);
  }
  const next: Record<string, readonly string[]> = {};
  for (const [sessionId, ids] of grouped.entries()) {
    next[sessionId] = ids;
  }
  return next;
}

export function isSendTargetValid(state: SendState): boolean {
  if (state.mode === "space") {
    return Boolean(state.spaceId && state.spaceId.trim().length > 0);
  }
  return true;
}

export function canEnterSendStep(state: SendState, targetStep: SendStep): boolean {
  if (state.step === 6) {
    return targetStep === 6;
  }
  switch (targetStep) {
    case 1:
      return true;
    case 2:
      return isSendTargetValid(state);
    case 3:
      return isSendTargetValid(state) && state.sessionIds.length > 0;
    case 4:
      return isSendTargetValid(state) && state.sessionIds.length > 0 && state.plan !== null;
    case 5:
      return (
        isSendTargetValid(state) &&
        state.sessionIds.length > 0 &&
        state.plan !== null &&
        state.challenge !== null
      );
    case 6:
      return state.result !== null;
  }
}

export function getSendStepValidationError(state: SendState, targetStep: SendStep): string | null {
  if (canEnterSendStep(state, targetStep)) return null;
  if (state.step === 6) {
    return "Share has already completed. Close this dialog to start a new share.";
  }
  if (!isSendTargetValid(state)) {
    return "Select a destination Hub Space before continuing.";
  }
  if (targetStep >= 3 && state.sessionIds.length === 0) {
    return "Select at least one session to share.";
  }
  if (targetStep >= 4 && state.plan === null) {
    return "Generate a share plan before reviewing.";
  }
  if (targetStep >= 5 && state.challenge === null) {
    return "Prepare step-up confirmation before approving.";
  }
  if (targetStep === 6 && state.result === null) {
    return "Complete step-up confirmation to finalize sharing.";
  }
  return "Cannot advance to the requested step.";
}

export function isFindingKept(state: SendState, sessionId: string, findingId: string): boolean {
  const keptForSession = state.keptFlags[sessionId];
  return keptForSession ? keptForSession.includes(findingId) : false;
}

export function selectKeptFlagsPayload(state: SendState): readonly SessionKeptFlags[] {
  const orderedSessionIds: string[] = [];
  const seen = new Set<string>();

  for (const sessionId of state.sessionIds) {
    if (!seen.has(sessionId)) {
      seen.add(sessionId);
      orderedSessionIds.push(sessionId);
    }
  }
  for (const sessionId of Object.keys(state.keptFlags)) {
    if (!seen.has(sessionId)) {
      seen.add(sessionId);
      orderedSessionIds.push(sessionId);
    }
  }

  const payload: SessionKeptFlags[] = [];
  for (const sessionId of orderedSessionIds) {
    const kept = state.keptFlags[sessionId];
    if (kept && kept.length > 0) {
      payload.push({
        session_id: sessionId,
        kept: [...kept],
      });
    }
  }
  return payload;
}

export function selectKeptFindingCount(state: SendState): number {
  let count = 0;
  for (const ids of Object.values(state.keptFlags)) {
    count += ids.length;
  }
  return count;
}

export function selectRedactedFindingCount(state: SendState): number {
  const total = state.scan?.findings.length ?? 0;
  return Math.max(0, total - selectKeptFindingCount(state));
}

export function sendReducer(state: SendState, action: SendAction): SendState {
  switch (action.type) {
    case "OPEN": {
      const base = createInitialSendState();
      const spaceId = action.spaceId?.trim() ? action.spaceId.trim() : null;
      const recipient = action.recipient ?? "";
      const inferredMode: SendTargetMode =
        action.mode ?? (spaceId ? "space" : "direct");

      return {
        ...base,
        open: true,
        step: 1,
        serverId: action.serverId ?? null,
        mode: inferredMode,
        spaceId,
        recipient,
        sessionIds: dedupeNonEmpty(action.sessionIds ?? []),
      };
    }

    case "RESET_CLOSE": {
      return createInitialSendState();
    }

    case "SET_SERVER": {
      const serverChanged = state.serverId !== null && state.serverId !== action.serverId;
      return {
        ...state,
        serverId: action.serverId,
        spaceId: serverChanged ? null : state.spaceId,
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "SET_MODE": {
      if (state.mode === action.mode) {
        return state;
      }
      return {
        ...state,
        mode: action.mode,
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "SET_SPACE": {
      const nextSpaceId = action.spaceId?.trim() ? action.spaceId.trim() : null;
      return {
        ...state,
        spaceId: nextSpaceId,
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "SET_RECIPIENT": {
      return {
        ...state,
        recipient: action.recipient,
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "TOGGLE_SESSION": {
      const id = action.sessionId.trim();
      if (!id) return state;
      const exists = state.sessionIds.includes(id);
      const nextSessions = exists
        ? state.sessionIds.filter((item) => item !== id)
        : [...state.sessionIds, id];
      return {
        ...state,
        sessionIds: nextSessions,
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "SET_SESSIONS": {
      return {
        ...state,
        sessionIds: dedupeNonEmpty(action.sessionIds),
        plan: null,
        scan: null,
        keptFlags: EMPTY_KEPT_FLAGS,
        challenge: null,
        error: null,
      };
    }

    case "SET_INCLUDE_ARTIFACTS": {
      return {
        ...state,
        includeArtifacts: action.includeArtifacts,
        plan: null,
        challenge: null,
        error: null,
      };
    }

    case "SET_LABEL": {
      return {
        ...state,
        label: action.label,
        challenge: null,
        error: null,
      };
    }

    case "SET_EXPIRY": {
      return {
        ...state,
        expiresInHours: normalizeExpiryHours(action.expiresInHours),
        challenge: null,
        error: null,
      };
    }

    case "PLAN_LOADED": {
      const nextState: SendState = {
        ...state,
        plan: action.plan,
        challenge: null,
        error: null,
      };
      if (action.advance && canEnterSendStep(nextState, 4)) {
        return {
          ...nextState,
          step: 4,
        };
      }
      return nextState;
    }

    case "SCAN_LOADED": {
      const nextState: SendState = {
        ...state,
        scan: action.scan,
        keptFlags: deriveInitialKeptFlags(action.scan.findings),
        challenge: null,
        error: null,
      };
      const shouldAdvance = action.advance ?? state.step < 3;
      if (shouldAdvance && canEnterSendStep(nextState, 3)) {
        return {
          ...nextState,
          step: 3,
        };
      }
      return nextState;
    }

    case "TOGGLE_KEEP_FINDING": {
      const existing = state.keptFlags[action.sessionId] ?? [];
      const currentlyKept = existing.includes(action.findingId);
      const nextKeep = action.keep ?? !currentlyKept;
      if (nextKeep === currentlyKept) {
        return state;
      }

      const nextSessionKept = nextKeep
        ? [...existing, action.findingId]
        : existing.filter((id) => id !== action.findingId);

      const nextKeptFlags: Record<string, readonly string[]> = { ...state.keptFlags };
      if (nextSessionKept.length === 0) {
        delete nextKeptFlags[action.sessionId];
      } else {
        nextKeptFlags[action.sessionId] = nextSessionKept;
      }

      return {
        ...state,
        keptFlags: nextKeptFlags,
        challenge: null,
        error: null,
      };
    }

    case "CHALLENGE_READY": {
      const nextState: SendState = {
        ...state,
        challenge: action.challenge,
        error: null,
      };
      if (canEnterSendStep(nextState, 5)) {
        return {
          ...nextState,
          step: 5,
        };
      }
      return nextState;
    }

    case "SENT": {
      return {
        ...state,
        step: 6,
        challenge: null,
        result: action.result,
        error: null,
      };
    }

    case "SET_ERROR": {
      return {
        ...state,
        error: action.error,
      };
    }

    case "SET_STEP": {
      if (action.step === state.step) {
        return state;
      }
      if (!canEnterSendStep(state, action.step)) {
        return state;
      }
      return {
        ...state,
        step: action.step,
        challenge: action.step < 5 ? null : state.challenge,
        error: null,
      };
    }

    case "BACK": {
      if (state.step <= 1 || state.step === 6) {
        return state;
      }
      const prevStep = (state.step - 1) as SendStep;
      return {
        ...state,
        step: prevStep,
        challenge: prevStep < 5 ? null : state.challenge,
        error: null,
      };
    }
  }
}
