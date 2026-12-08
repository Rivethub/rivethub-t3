import type {
  PrepareActionResult,
  ShareReceiveImportResponse,
  ShareReceiveInspectResponse,
  ShareServerEntry,
} from "../rpc/contract.ts";

export type ReceiveStep = 1 | 2 | 3;
export type ReceiveStepName = "input" | "inspect" | "done";

export const RECEIVE_STEP_ORDER: readonly ReceiveStep[] = [1, 2, 3];

export const RECEIVE_STEP_NAMES: Readonly<Record<ReceiveStep, ReceiveStepName>> = {
  1: "input",
  2: "inspect",
  3: "done",
};

export const RECEIVE_STEP_LABELS: Readonly<Record<ReceiveStep, string>> = {
  1: "Input",
  2: "Inspect",
  3: "Done",
};

export interface ReceiveState {
  readonly open: boolean;
  readonly step: ReceiveStep;
  readonly serverId: string | null;
  readonly shareCodeOrUrl: string;
  readonly inspectedCodeOrUrl: string | null;
  readonly inspectedServerId: string | null;
  readonly targetSpaceId: string | null;
  readonly inspect: ShareReceiveInspectResponse | null;
  readonly challenge: PrepareActionResult | null;
  readonly result: ShareReceiveImportResponse | null;
  readonly error: string | null;
}

export type ReceiveAction =
  | {
      readonly type: "OPEN";
      readonly serverId?: string | null;
      readonly shareCodeOrUrl?: string | null;
      readonly targetSpaceId?: string | null;
    }
  | { readonly type: "RESET_CLOSE" }
  | { readonly type: "SET_SERVER"; readonly serverId: string | null }
  | { readonly type: "SET_CODE"; readonly shareCodeOrUrl: string }
  | { readonly type: "SET_TARGET_SPACE"; readonly targetSpaceId: string | null }
  | {
      readonly type: "INSPECTED";
      readonly inspect: ShareReceiveInspectResponse;
      readonly shareCodeOrUrl?: string;
      readonly serverId?: string | null;
    }
  | { readonly type: "CHALLENGE_READY"; readonly challenge: PrepareActionResult }
  | { readonly type: "IMPORTED"; readonly result: ShareReceiveImportResponse }
  | { readonly type: "SET_ERROR"; readonly error: string | null }
  | { readonly type: "SET_STEP"; readonly step: ReceiveStep };

export function createInitialReceiveState(): ReceiveState {
  return {
    open: false,
    step: 1,
    serverId: null,
    shareCodeOrUrl: "",
    inspectedCodeOrUrl: null,
    inspectedServerId: null,
    targetSpaceId: null,
    inspect: null,
    challenge: null,
    result: null,
    error: null,
  };
}

export function canEnterReceiveStep(state: ReceiveState, targetStep: ReceiveStep): boolean {
  if (state.step === 3) {
    return targetStep === 3;
  }
  switch (targetStep) {
    case 1:
      return true;
    case 2:
      return state.inspect !== null;
    case 3:
      return state.result !== null;
  }
}

export function getReceiveStepValidationError(
  state: ReceiveState,
  targetStep: ReceiveStep,
): string | null {
  if (canEnterReceiveStep(state, targetStep)) return null;
  if (state.step === 3) {
    return "Import already completed. Close this dialog to receive another share.";
  }
  if (targetStep === 2 && state.inspect === null) {
    return "Inspect a valid share code or URL before continuing.";
  }
  if (targetStep === 3 && state.result === null) {
    return "Approve and import the share first.";
  }
  return "Cannot advance to the requested step.";
}

export function detectServerIdFromShareInput(
  shareCodeOrUrl: string,
  servers: readonly ShareServerEntry[],
): string | null {
  const trimmed = shareCodeOrUrl.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) {
    return null;
  }
  try {
    const inputUrl = new URL(trimmed);
    const inputOrigin = inputUrl.origin.toLowerCase();
    const inputHost = inputUrl.host.toLowerCase();

    for (const server of servers) {
      try {
        const serverUrl = new URL(server.url);
        if (serverUrl.origin.toLowerCase() === inputOrigin) {
          return server.id;
        }
      } catch {
        continue;
      }
    }

    for (const server of servers) {
      try {
        const serverUrl = new URL(server.url);
        if (serverUrl.host.toLowerCase() === inputHost) {
          return server.id;
        }
      } catch {
        continue;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function receiveReducer(state: ReceiveState, action: ReceiveAction): ReceiveState {
  switch (action.type) {
    case "OPEN": {
      return {
        ...createInitialReceiveState(),
        open: true,
        step: 1,
        serverId: action.serverId ?? null,
        shareCodeOrUrl: action.shareCodeOrUrl ?? "",
        targetSpaceId: action.targetSpaceId ?? null,
      };
    }

    case "RESET_CLOSE": {
      return createInitialReceiveState();
    }

    case "SET_SERVER": {
      return {
        ...state,
        step: state.step === 2 ? 1 : state.step,
        serverId: action.serverId,
        inspectedCodeOrUrl: null,
        inspectedServerId: null,
        inspect: null,
        challenge: null,
        error: null,
      };
    }

    case "SET_CODE": {
      return {
        ...state,
        step: state.step === 2 ? 1 : state.step,
        shareCodeOrUrl: action.shareCodeOrUrl,
        inspectedCodeOrUrl: null,
        inspectedServerId: null,
        inspect: null,
        challenge: null,
        error: null,
      };
    }

    case "SET_TARGET_SPACE": {
      const nextSpaceId = action.targetSpaceId?.trim() ? action.targetSpaceId.trim() : null;
      return {
        ...state,
        targetSpaceId: nextSpaceId,
        challenge: null,
        error: null,
      };
    }

    case "INSPECTED": {
      return {
        ...state,
        step: 2,
        inspect: action.inspect,
        inspectedCodeOrUrl: action.shareCodeOrUrl ?? (state.shareCodeOrUrl.trim() || null),
        inspectedServerId: action.serverId !== undefined ? action.serverId : state.serverId,
        challenge: null,
        error: null,
      };
    }

    case "CHALLENGE_READY": {
      if (state.inspect === null) {
        return state;
      }
      return {
        ...state,
        challenge: action.challenge,
        error: null,
      };
    }

    case "IMPORTED": {
      return {
        ...state,
        step: 3,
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
      if (!canEnterReceiveStep(state, action.step)) {
        return state;
      }
      return {
        ...state,
        step: action.step,
        challenge: action.step === 1 ? null : state.challenge,
        error: null,
      };
    }
  }
}
