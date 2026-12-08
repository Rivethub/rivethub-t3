import { describe, expect, it } from "vitest";
import type {
  PrepareActionResult,
  ShareReceiveImportResponse,
  ShareReceiveInspectResponse,
  ShareSendConfirmResponse,
  ShareSendPlanResponse,
  ShareSendScanResponse,
  ShareServerEntry,
} from "../../src/core/rpc/contract.ts";
import {
  canEnterReceiveStep,
  createInitialReceiveState,
  detectServerIdFromShareInput,
  getReceiveStepValidationError,
  RECEIVE_STEP_NAMES,
  receiveReducer,
} from "../../src/core/share/receiveModel.ts";
import {
  canEnterSendStep,
  createInitialSendState,
  getSendStepValidationError,
  isFindingKept,
  isSendTargetValid,
  SEND_STEP_NAMES,
  selectKeptFindingCount,
  selectKeptFlagsPayload,
  selectRedactedFindingCount,
  sendReducer,
} from "../../src/core/share/sendModel.ts";
import { parseRhRpcError, redactSensitiveText } from "../../src/core/rpc/errors.ts";

const SAMPLE_PLAN: ShareSendPlanResponse = {
  planId: "plan-123",
  mode: "space",
  sessionCount: 2,
  estimatedBytes: 42_500,
  recipients: ["space:engineering", "@alice"],
  warnings: ["Includes 1 large tool output"],
};

const SAMPLE_SCAN: ShareSendScanResponse = {
  scanId: "scan-456",
  clean: false,
  findings: [
    {
      id: "find-secret-1",
      sessionId: "sess-1",
      category: "api_key",
      severity: "high",
      preview: "sk-live-****",
      defaultAction: "redact",
    },
    {
      id: "find-email-2",
      sessionId: "sess-1",
      category: "email",
      severity: "low",
      preview: "dev@example.com",
      defaultAction: "keep",
    },
    {
      id: "find-token-3",
      sessionId: "sess-2",
      category: "bearer_token",
      severity: "medium",
      preview: "Bearer eyJ...",
      defaultAction: "redact",
    },
  ],
};

const SAMPLE_SEND_CHALLENGE: PrepareActionResult = {
  challengeId: "chal-send-1",
  action: "share.sendConfirm",
  summary: "Send 2 encrypted session(s) to space Engineering",
  paramsHash: "sha256:abcdef0123456789",
  expiresAt: "2026-12-08T12:15:00Z",
};

const SAMPLE_SEND_RESULT: ShareSendConfirmResponse = {
  shareId: "share-789",
  shareCode: "rh_share_superSecretCode12345",
  shareUrl: "https://rivethub.cloud/s/rh_share_superSecretCode12345",
  expiresAt: "2026-12-15T12:00:00Z",
  recipientSummary: "Engineering (4 members)",
};

const SAMPLE_SERVERS: readonly ShareServerEntry[] = [
  {
    id: "srv-cloud",
    url: "https://rivethub.cloud",
    label: "RivetHub Cloud",
    kind: "cloud",
    signedIn: true,
    username: "@phil",
    tlsPinned: true,
    isDefault: true,
  },
  {
    id: "srv-ent",
    url: "https://hub.acme.corp",
    label: "Acme Enterprise",
    kind: "enterprise",
    signedIn: true,
    username: "phil@acme.corp",
    tlsPinned: true,
    isDefault: false,
  },
  {
    id: "srv-team",
    url: "https://team-hub.internal:8443",
    label: "Core Infra Team",
    kind: "team",
    signedIn: false,
    username: null,
    tlsPinned: false,
    isDefault: false,
  },
];

const SAMPLE_INSPECT: ShareReceiveInspectResponse = {
  inspectId: "insp-999",
  serverUrl: "https://hub.acme.corp",
  manifest: {
    sender: "@alice",
    senderFingerprint: "ed25519:7f3a9c1122334455",
    label: "Incident debugging handoff",
    serverUrl: "https://hub.acme.corp",
    createdAt: "2026-12-08T10:00:00Z",
    expiresAt: "2026-12-10T10:00:00Z",
    sessionCount: 2,
    sessions: [
      {
        id: "sess-a",
        title: "Investigate TLS pin rotation",
        harness: "claude-code",
        project: "rivethub-t3",
        cwd: "/work/rivethub-t3",
        nativeSessionId: "nat-a",
        importKey: null,
        startedAt: "2026-12-08T09:00:00Z",
        updatedAt: "2026-12-08T09:45:00Z",
        messageCount: 18,
      },
    ],
    verified: true,
  },
};

const SAMPLE_RECEIVE_CHALLENGE: PrepareActionResult = {
  challengeId: "chal-recv-1",
  action: "share.receiveImport",
  summary: "Import 2 session(s) from @alice",
  paramsHash: "sha256:9876543210fedcba",
  expiresAt: "2026-12-08T12:20:00Z",
};

const SAMPLE_IMPORT_RESULT: ShareReceiveImportResponse = {
  importedCount: 2,
  importedSessionIds: ["sess-imp-1", "sess-imp-2"],
  label: "Incident debugging handoff",
};

describe("sendReducer (6-step uncached share send state machine)", () => {
  it("starts closed at step 1 with empty sensitive state", () => {
    const initial = createInitialSendState();
    expect(initial.open).toBe(false);
    expect(initial.step).toBe(1);
    expect(SEND_STEP_NAMES[initial.step]).toBe("target");
    expect(initial.sessionIds).toEqual([]);
    expect(initial.plan).toBeNull();
    expect(initial.scan).toBeNull();
    expect(initial.keptFlags).toEqual({});
    expect(initial.challenge).toBeNull();
    expect(initial.result).toBeNull();
    expect(initial.error).toBeNull();
  });

  it("opens with preselected space/sessions deduplicated and infers direct mode when recipient given", () => {
    const spaceOpen = sendReducer(createInitialSendState(), {
      type: "OPEN",
      serverId: "srv-cloud",
      spaceId: "space-eng",
      sessionIds: ["sess-1", "sess-2", "sess-1", "  "],
    });
    expect(spaceOpen.open).toBe(true);
    expect(spaceOpen.mode).toBe("space");
    expect(spaceOpen.spaceId).toBe("space-eng");
    expect(spaceOpen.sessionIds).toEqual(["sess-1", "sess-2"]);
    expect(isSendTargetValid(spaceOpen)).toBe(true);

    const directOpen = sendReducer(createInitialSendState(), {
      type: "OPEN",
      recipient: "@bob",
    });
    expect(directOpen.mode).toBe("direct");
    expect(directOpen.recipient).toBe("@bob");
    expect(isSendTargetValid(directOpen)).toBe(true);
  });

  it("walks cleanly through all 6 steps and derives privacy kept_flags", () => {
    let state = sendReducer(createInitialSendState(), {
      type: "OPEN",
      serverId: "srv-cloud",
    });

    // Step 1: target
    state = sendReducer(state, { type: "SET_SPACE", spaceId: "space-eng" });
    state = sendReducer(state, { type: "SET_STEP", step: 2 });
    expect(state.step).toBe(2);
    expect(SEND_STEP_NAMES[state.step]).toBe("sessions");

    // Step 2: sessions + metadata
    state = sendReducer(state, { type: "TOGGLE_SESSION", sessionId: "sess-1" });
    state = sendReducer(state, { type: "TOGGLE_SESSION", sessionId: "sess-2" });
    state = sendReducer(state, { type: "TOGGLE_SESSION", sessionId: "sess-3" });
    state = sendReducer(state, { type: "TOGGLE_SESSION", sessionId: "sess-3" });
    expect(state.sessionIds).toEqual(["sess-1", "sess-2"]);

    state = sendReducer(state, { type: "SET_INCLUDE_ARTIFACTS", includeArtifacts: true });
    state = sendReducer(state, { type: "SET_LABEL", label: "Sprint handoff" });
    state = sendReducer(state, { type: "SET_EXPIRY", expiresInHours: 72 });
    expect(state.includeArtifacts).toBe(true);
    expect(state.label).toBe("Sprint handoff");
    expect(state.expiresInHours).toBe(72);

    // Load plan & scan -> enters Step 3 (privacy)
    state = sendReducer(state, { type: "PLAN_LOADED", plan: SAMPLE_PLAN });
    state = sendReducer(state, { type: "SCAN_LOADED", scan: SAMPLE_SCAN });
    expect(state.step).toBe(3);
    expect(SEND_STEP_NAMES[state.step]).toBe("privacy");

    // Initial kept_flags respects defaultAction ("keep" vs "redact")
    expect(isFindingKept(state, "sess-1", "find-secret-1")).toBe(false);
    expect(isFindingKept(state, "sess-1", "find-email-2")).toBe(true);
    expect(isFindingKept(state, "sess-2", "find-token-3")).toBe(false);
    expect(selectKeptFindingCount(state)).toBe(1);
    expect(selectRedactedFindingCount(state)).toBe(2);

    // Toggle keep on find-token-3, and redact find-email-2
    state = sendReducer(state, {
      type: "TOGGLE_KEEP_FINDING",
      sessionId: "sess-2",
      findingId: "find-token-3",
    });
    state = sendReducer(state, {
      type: "TOGGLE_KEEP_FINDING",
      sessionId: "sess-1",
      findingId: "find-email-2",
      keep: false,
    });
    expect(selectKeptFlagsPayload(state)).toEqual([
      { session_id: "sess-2", kept: ["find-token-3"] },
    ]);
    expect(selectKeptFindingCount(state)).toBe(1);
    expect(selectRedactedFindingCount(state)).toBe(2);

    // Step 4: review
    state = sendReducer(state, { type: "SET_STEP", step: 4 });
    expect(state.step).toBe(4);
    expect(SEND_STEP_NAMES[state.step]).toBe("review");

    // Step 5: confirm
    state = sendReducer(state, {
      type: "CHALLENGE_READY",
      challenge: SAMPLE_SEND_CHALLENGE,
    });
    expect(state.step).toBe(5);
    expect(SEND_STEP_NAMES[state.step]).toBe("confirm");
    expect(state.challenge?.challengeId).toBe("chal-send-1");

    // Step 6: complete
    state = sendReducer(state, { type: "SENT", result: SAMPLE_SEND_RESULT });
    expect(state.step).toBe(6);
    expect(SEND_STEP_NAMES[state.step]).toBe("complete");
    expect(state.challenge).toBeNull();
    expect(state.result?.shareCode).toBe("rh_share_superSecretCode12345");
  });

  it("enforces step guards and invalidates stale downstream state on mutations", () => {
    let state = sendReducer(createInitialSendState(), { type: "OPEN" });

    // Default OPEN enters bearer direct mode and allows Step 2 without a recipient
    expect(state.mode).toBe("direct");
    expect(isSendTargetValid(state)).toBe(true);
    expect(canEnterSendStep(state, 2)).toBe(true);

    // Explicit Hub Space mode requires selecting a Hub Space
    state = sendReducer(state, { type: "SET_MODE", mode: "space" });
    expect(canEnterSendStep(state, 2)).toBe(false);
    expect(getSendStepValidationError(state, 2)).toContain("Hub Space");
    expect(sendReducer(state, { type: "SET_STEP", step: 2 }).step).toBe(1);

    // Direct mode allows empty or populated recipient; Step 3 still requires sessions
    state = sendReducer(state, { type: "SET_MODE", mode: "direct" });
    expect(canEnterSendStep(state, 2)).toBe(true);
    state = sendReducer(state, { type: "SET_RECIPIENT", recipient: "@alice" });
    expect(canEnterSendStep(state, 2)).toBe(true);
    expect(canEnterSendStep(state, 3)).toBe(false); // no sessions yet

    state = sendReducer(state, { type: "SET_SESSIONS", sessionIds: ["sess-1"] });
    expect(canEnterSendStep(state, 3)).toBe(true);
    expect(canEnterSendStep(state, 4)).toBe(false); // no plan yet

    state = sendReducer(state, { type: "PLAN_LOADED", plan: SAMPLE_PLAN });
    state = sendReducer(state, { type: "SCAN_LOADED", scan: SAMPLE_SCAN });
    expect(canEnterSendStep(state, 4)).toBe(true);
    expect(canEnterSendStep(state, 5)).toBe(false); // no challenge yet

    state = sendReducer(state, { type: "CHALLENGE_READY", challenge: SAMPLE_SEND_CHALLENGE });
    expect(state.step).toBe(5);
    expect(canEnterSendStep(state, 6)).toBe(false); // no result yet

    // BACK from step 5 returns to step 4 and clears step-up challenge
    state = sendReducer(state, { type: "BACK" });
    expect(state.step).toBe(4);
    expect(state.challenge).toBeNull();

    // Mutating recipient clears plan, scan, and keptFlags
    state = sendReducer(state, { type: "SET_RECIPIENT", recipient: "@charlie" });
    expect(state.plan).toBeNull();
    expect(state.scan).toBeNull();
    expect(state.keptFlags).toEqual({});

    // Switching server clears spaceId when serverId was already set
    state = sendReducer(state, { type: "SET_SERVER", serverId: "srv-cloud" });
    state = sendReducer(state, { type: "SET_SPACE", spaceId: "space-1" });
    state = sendReducer(state, { type: "SET_SERVER", serverId: "srv-ent" });
    expect(state.spaceId).toBeNull();
  });

  it("blocks BACK or SET_STEP from terminal step 6 and wipes all sensitive data on RESET_CLOSE", () => {
    let state = sendReducer(createInitialSendState(), {
      type: "OPEN",
      serverId: "srv-cloud",
      spaceId: "space-eng",
      sessionIds: ["sess-1"],
    });
    state = sendReducer(state, { type: "SET_LABEL", label: "Confidential" });
    state = sendReducer(state, { type: "PLAN_LOADED", plan: SAMPLE_PLAN });
    state = sendReducer(state, { type: "SCAN_LOADED", scan: SAMPLE_SCAN });
    state = sendReducer(state, { type: "CHALLENGE_READY", challenge: SAMPLE_SEND_CHALLENGE });
    state = sendReducer(state, { type: "SENT", result: SAMPLE_SEND_RESULT });

    expect(sendReducer(state, { type: "BACK" }).step).toBe(6);
    expect(sendReducer(state, { type: "SET_STEP", step: 1 }).step).toBe(6);

    const wiped = sendReducer(state, { type: "RESET_CLOSE" });
    expect(wiped).toEqual(createInitialSendState());
    expect(wiped.open).toBe(false);
    expect(wiped.result).toBeNull();
    expect(wiped.challenge).toBeNull();
    expect(wiped.plan).toBeNull();
    expect(wiped.scan).toBeNull();
    expect(wiped.keptFlags).toEqual({});
    expect(wiped.recipient).toBe("");
    expect(wiped.label).toBe("");
    expect(wiped.sessionIds).toEqual([]);
  });

  it("handles SET_ERROR and normalizes invalid expiry values", () => {
    let state = sendReducer(createInitialSendState(), { type: "OPEN" });
    state = sendReducer(state, { type: "SET_ERROR", error: "Network offline" });
    expect(state.error).toBe("Network offline");
    state = sendReducer(state, { type: "SET_EXPIRY", expiresInHours: 0 });
    expect(state.expiresInHours).toBeNull();
    expect(state.error).toBeNull();
    state = sendReducer(state, { type: "SET_EXPIRY", expiresInHours: -12 });
    expect(state.expiresInHours).toBeNull();
  });
});

describe("receiveReducer (3-step uncached share receive state machine)", () => {
  it("walks cleanly through all 3 steps (input -> inspect -> done)", () => {
    let state = receiveReducer(createInitialReceiveState(), {
      type: "OPEN",
      serverId: "srv-ent",
      shareCodeOrUrl: "https://hub.acme.corp/s/rh_share_abc123",
    });
    expect(state.open).toBe(true);
    expect(state.step).toBe(1);
    expect(RECEIVE_STEP_NAMES[state.step]).toBe("input");

    // Step 2: inspect
    state = receiveReducer(state, {
      type: "INSPECTED",
      inspect: SAMPLE_INSPECT,
      shareCodeOrUrl: "https://hub.acme.corp/s/rh_share_abc123",
      serverId: "srv-ent",
    });
    expect(state.step).toBe(2);
    expect(RECEIVE_STEP_NAMES[state.step]).toBe("inspect");
    expect(state.inspect?.manifest.verified).toBe(true);
    expect(state.inspectedCodeOrUrl).toBe("https://hub.acme.corp/s/rh_share_abc123");
    expect(state.inspectedServerId).toBe("srv-ent");

    // Selecting target space keeps inspect and clears any prior challenge
    state = receiveReducer(state, {
      type: "CHALLENGE_READY",
      challenge: SAMPLE_RECEIVE_CHALLENGE,
    });
    expect(state.challenge?.challengeId).toBe("chal-recv-1");

    state = receiveReducer(state, {
      type: "SET_TARGET_SPACE",
      targetSpaceId: "space-security",
    });
    expect(state.targetSpaceId).toBe("space-security");
    expect(state.challenge).toBeNull();

    // Re-prepare challenge and import -> Step 3: done
    state = receiveReducer(state, {
      type: "CHALLENGE_READY",
      challenge: SAMPLE_RECEIVE_CHALLENGE,
    });
    state = receiveReducer(state, { type: "IMPORTED", result: SAMPLE_IMPORT_RESULT });
    expect(state.step).toBe(3);
    expect(RECEIVE_STEP_NAMES[state.step]).toBe("done");
    expect(state.challenge).toBeNull();
    expect(state.result?.importedCount).toBe(2);
    expect(state.result?.importedSessionIds).toEqual(["sess-imp-1", "sess-imp-2"]);
  });

  it("guards invalid step transitions and resets to step 1 when code or server changes", () => {
    let state = receiveReducer(createInitialReceiveState(), { type: "OPEN" });

    expect(canEnterReceiveStep(state, 2)).toBe(false);
    expect(getReceiveStepValidationError(state, 2)).toContain("Inspect");
    expect(receiveReducer(state, { type: "SET_STEP", step: 2 }).step).toBe(1);

    // CHALLENGE_READY is ignored before inspect completes
    expect(
      receiveReducer(state, {
        type: "CHALLENGE_READY",
        challenge: SAMPLE_RECEIVE_CHALLENGE,
      }).challenge,
    ).toBeNull();

    state = receiveReducer(state, {
      type: "INSPECTED",
      inspect: SAMPLE_INSPECT,
      shareCodeOrUrl: "rh_share_initial",
      serverId: "srv-cloud",
    });
    expect(state.step).toBe(2);
    expect(state.inspectedCodeOrUrl).toBe("rh_share_initial");
    expect(state.inspectedServerId).toBe("srv-cloud");
    expect(canEnterReceiveStep(state, 3)).toBe(false);

    // Changing code invalidates inspect and returns to step 1
    const afterCodeEdit = receiveReducer(state, {
      type: "SET_CODE",
      shareCodeOrUrl: "rh_share_different",
    });
    expect(afterCodeEdit.step).toBe(1);
    expect(afterCodeEdit.inspect).toBeNull();
    expect(afterCodeEdit.inspectedCodeOrUrl).toBeNull();
    expect(afterCodeEdit.inspectedServerId).toBeNull();
    expect(afterCodeEdit.challenge).toBeNull();

    // Changing server also invalidates inspect and returns to step 1
    const afterServerEdit = receiveReducer(state, {
      type: "SET_SERVER",
      serverId: "srv-team",
    });
    expect(afterServerEdit.step).toBe(1);
    expect(afterServerEdit.inspect).toBeNull();
    expect(afterServerEdit.inspectedCodeOrUrl).toBeNull();
    expect(afterServerEdit.inspectedServerId).toBeNull();

    // Step 3 is terminal
    const done = receiveReducer(state, { type: "IMPORTED", result: SAMPLE_IMPORT_RESULT });
    expect(receiveReducer(done, { type: "SET_STEP", step: 1 }).step).toBe(3);
  });

  it("wipes shareCodeOrUrl, inspect, challenge, and result on RESET_CLOSE", () => {
    let state = receiveReducer(createInitialReceiveState(), {
      type: "OPEN",
      serverId: "srv-ent",
      shareCodeOrUrl: "https://hub.acme.corp/s/rh_share_sensitiveToken999",
    });
    state = receiveReducer(state, {
      type: "INSPECTED",
      inspect: SAMPLE_INSPECT,
      shareCodeOrUrl: "https://hub.acme.corp/s/rh_share_sensitiveToken999",
      serverId: "srv-ent",
    });
    state = receiveReducer(state, {
      type: "CHALLENGE_READY",
      challenge: SAMPLE_RECEIVE_CHALLENGE,
    });
    state = receiveReducer(state, { type: "IMPORTED", result: SAMPLE_IMPORT_RESULT });
    state = receiveReducer(state, { type: "SET_ERROR", error: "transient error" });

    const wiped = receiveReducer(state, { type: "RESET_CLOSE" });
    expect(wiped).toEqual(createInitialReceiveState());
    expect(wiped.open).toBe(false);
    expect(wiped.shareCodeOrUrl).toBe("");
    expect(wiped.inspectedCodeOrUrl).toBeNull();
    expect(wiped.inspectedServerId).toBeNull();
    expect(wiped.serverId).toBeNull();
    expect(wiped.targetSpaceId).toBeNull();
    expect(wiped.inspect).toBeNull();
    expect(wiped.challenge).toBeNull();
    expect(wiped.result).toBeNull();
    expect(wiped.error).toBeNull();
  });

  it("auto-detects configured server IDs from share URLs across cloud, enterprise, and team servers", () => {
    expect(
      detectServerIdFromShareInput(
        "https://rivethub.cloud/s/rh_share_123",
        SAMPLE_SERVERS,
      ),
    ).toBe("srv-cloud");
    expect(
      detectServerIdFromShareInput(
        "https://hub.acme.corp/shares/abc",
        SAMPLE_SERVERS,
      ),
    ).toBe("srv-ent");
    expect(
      detectServerIdFromShareInput(
        "https://team-hub.internal:8443/s/xyz",
        SAMPLE_SERVERS,
      ),
    ).toBe("srv-team");
    expect(
      detectServerIdFromShareInput("rh_share_plain_code_only", SAMPLE_SERVERS),
    ).toBeNull();
    expect(
      detectServerIdFromShareInput("https://unknown.example.org/s/1", SAMPLE_SERVERS),
    ).toBeNull();
  });
});

describe("RPC error parsing and credential redaction", () => {
  it("extracts typed error codes across wrapped Error prefixes and stacks", () => {
    const wrapped = new Error("RhRpcError: [RH_OFFLINE] Node stopped\n    at foo (bar.ts:1:1)");
    const parsed = parseRhRpcError(wrapped);
    expect(parsed.code).toBe("RH_OFFLINE");
    expect(parsed.message).toBe("Node stopped");
  });

  it("redacts rhb1 codes and share URL secret fragments", () => {
    const raw =
      "Failed for rhb1:rivethub.cloud/drop#secretKey123, https://rivethub.cloud/s/drop#secretKey123, and https://rivethub.cloud/share/drop#secretKey123";
    const safe = redactSensitiveText(raw);
    expect(safe).not.toContain("secretKey123");
    expect(safe).toContain("[REDACTED]");
  });
});
