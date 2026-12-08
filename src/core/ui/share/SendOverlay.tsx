import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState } from "react";
import type {
  PrivacyFinding,
  SessionSummary,
  ShareServerEntry,
} from "../../rpc/contract.ts";
import { parseRhRpcError, redactSensitiveText } from "../../rpc/errors.ts";
import {
  canEnterSendStep,
  createInitialSendState,
  getSendStepValidationError,
  isFindingKept,
  SEND_STEP_LABELS,
  SEND_STEP_ORDER,
  selectKeptFindingCount,
  selectKeptFlagsPayload,
  selectRedactedFindingCount,
  sendReducer,
} from "../../share/sendModel.ts";
import type { SendOverlayProps } from "./types.ts";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function formatServerKind(kind: ShareServerEntry["kind"]): string {
  switch (kind) {
    case "cloud":
      return "Cloud";
    case "enterprise":
      return "Enterprise";
    case "team":
      return "Team";
  }
}

function severityBadgeClass(severity: PrivacyFinding["severity"]): string {
  switch (severity) {
    case "high":
      return "rh-badge rh-badge-danger";
    case "medium":
      return "rh-badge rh-badge-warn";
    case "low":
      return "rh-badge";
  }
}

function formatSafeError(error: unknown): string {
  const parsed = parseRhRpcError(error);
  return redactSensitiveText(parsed.message);
}

export function SendOverlay({
  open,
  rpc,
  initialSessionIds,
  initialSpaceId,
  onClose,
  onCompleted,
}: SendOverlayProps) {
  const titleId = useId();
  const [state, dispatch] = useReducer(sendReducer, undefined, createInitialSendState);

  const [servers, setServers] = useState<readonly ShareServerEntry[]>([]);
  const [sessions, setSessions] = useState<readonly SessionSummary[]>([]);
  const [sessionFilter, setSessionFilter] = useState("");
  const [extraRedactionsText, setExtraRedactionsText] = useState("");
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<"code" | "url" | null>(null);

  const openInstanceRef = useRef(0);
  const requestSeqRef = useRef(0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wipeLocalEphemeralState = useCallback(() => {
    if (copyTimerRef.current !== null) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setServers([]);
    setSessions([]);
    setSessionFilter("");
    setExtraRedactionsText("");
    setBusyMessage(null);
    setCopiedField(null);
  }, []);

  const handleClose = useCallback(() => {
    openInstanceRef.current += 1;
    requestSeqRef.current += 1;
    const activeChallengeId = state.challenge?.challengeId;
    if (activeChallengeId) {
      void rpc
        .confirmAction({ challengeId: activeChallengeId, approved: false })
        .catch(() => undefined);
    }
    dispatch({ type: "RESET_CLOSE" });
    wipeLocalEphemeralState();
    onClose();
  }, [onClose, rpc, state.challenge?.challengeId, wipeLocalEphemeralState]);

  useEffect(() => {
    openInstanceRef.current += 1;
    requestSeqRef.current += 1;
    if (!open) {
      dispatch({ type: "RESET_CLOSE" });
      wipeLocalEphemeralState();
      return;
    }

    const instanceId = openInstanceRef.current;
    dispatch({
      type: "OPEN",
      spaceId: initialSpaceId ?? null,
      mode: "direct",
      sessionIds: initialSessionIds ?? [],
    });

    let cancelled = false;
    setBusyMessage("Loading share servers...");

    void rpc
      .shareServers()
      .then((res) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        setServers(res.servers);
        const preferred =
          res.servers.find((srv) => srv.isDefault) ?? res.servers[0] ?? null;
        if (preferred) {
          dispatch({ type: "SET_SERVER", serverId: preferred.id });
        }
      })
      .catch((error) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
      })
      .finally(() => {
        if (!cancelled && openInstanceRef.current === instanceId) {
          setBusyMessage(null);
        }
      });

    return () => {
      cancelled = true;
      openInstanceRef.current += 1;
      requestSeqRef.current += 1;
    };
  }, [open, initialSessionIds, initialSpaceId, rpc, wipeLocalEphemeralState]);

  useEffect(() => {
    if (!open || state.step !== 2) return;
    let cancelled = false;
    const instanceId = openInstanceRef.current;
    const query = sessionFilter.trim() || undefined;
    void rpc
      .listSelectableSessions(query)
      .then((list) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        setSessions(list);
      })
      .catch((error) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
      });

    return () => {
      cancelled = true;
    };
  }, [open, state.step, sessionFilter, rpc]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busyMessage) {
        event.preventDefault();
        handleClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, busyMessage, handleClose]);

  const selectedServer = useMemo(
    () => servers.find((item) => item.id === state.serverId) ?? null,
    [servers, state.serverId],
  );

  const keptCount = selectKeptFindingCount(state);
  const redactedCount = selectRedactedFindingCount(state);

  const parseExtraRedactions = (): readonly string[] | undefined => {
    const terms = extraRedactionsText
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    return terms.length > 0 ? terms : undefined;
  };

  const handlePlanAndScan = async () => {
    const validationError = getSendStepValidationError(state, 3);
    if (validationError) {
      dispatch({ type: "SET_ERROR", error: validationError });
      return;
    }

    const instanceId = openInstanceRef.current;
    const reqSeq = ++requestSeqRef.current;
    const snapshotServerId = state.serverId;
    const snapshotRecipient = state.recipient.trim();
    const snapshotSessionIds = [...state.sessionIds];
    const snapshotIncludeArtifacts = state.includeArtifacts;
    const extraRedactions = parseExtraRedactions();

    setBusyMessage("Creating encrypted share plan and scanning for sensitive data...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const plan = await rpc.shareSendPlan({
        ...(snapshotServerId ? { serverId: snapshotServerId } : {}),
        ...(snapshotRecipient ? { recipient: snapshotRecipient } : {}),
        sessionIds: snapshotSessionIds,
        includeArtifacts: snapshotIncludeArtifacts,
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "PLAN_LOADED", plan });

      const scan = await rpc.shareSendScan({
        planId: plan.planId,
        sessionIds: snapshotSessionIds,
        ...(extraRedactions ? { extraRedactions: [...extraRedactions] } : {}),
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SCAN_LOADED", scan, advance: true });
    } catch (error) {
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId && requestSeqRef.current === reqSeq) {
        setBusyMessage(null);
      }
    }
  };

  const handleRescan = async () => {
    if (!state.plan) return;
    const instanceId = openInstanceRef.current;
    const reqSeq = ++requestSeqRef.current;
    const snapshotPlanId = state.plan.planId;
    const snapshotSessionIds = [...state.sessionIds];
    const extraRedactions = parseExtraRedactions();

    setBusyMessage("Re-running privacy scan...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const scan = await rpc.shareSendScan({
        planId: snapshotPlanId,
        sessionIds: snapshotSessionIds,
        ...(extraRedactions ? { extraRedactions: [...extraRedactions] } : {}),
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SCAN_LOADED", scan, advance: false });
    } catch (error) {
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId && requestSeqRef.current === reqSeq) {
        setBusyMessage(null);
      }
    }
  };

  const handlePrepareConfirmation = async () => {
    if (!state.plan) {
      dispatch({ type: "SET_ERROR", error: "Generate a share plan before confirming." });
      return;
    }

    const instanceId = openInstanceRef.current;
    const reqSeq = ++requestSeqRef.current;
    const snapshotPlanId = state.plan.planId;
    const snapshotScanId = state.scan?.scanId;
    const snapshotServerId = state.serverId;
    const snapshotRecipient = state.recipient.trim();
    const snapshotSessionIds = [...state.sessionIds];
    const keptFlagsPayload = selectKeptFlagsPayload(state);
    const targetSummary = snapshotRecipient
      ? `bearer share (${snapshotRecipient})`
      : "encrypted bearer share";

    setBusyMessage("Preparing step-up confirmation challenge...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const challenge = await rpc.prepareAction({
        action: "share.sendConfirm",
        summary: `Create ${targetSummary} for ${snapshotSessionIds.length} session(s)`,
        params: {
          planId: snapshotPlanId,
          ...(snapshotScanId ? { scanId: snapshotScanId } : {}),
          ...(snapshotServerId ? { serverId: snapshotServerId } : {}),
          ...(snapshotRecipient ? { recipient: snapshotRecipient } : {}),
          sessions: snapshotSessionIds,
          kept_flags: keptFlagsPayload,
        },
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "CHALLENGE_READY", challenge });
    } catch (error) {
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId && requestSeqRef.current === reqSeq) {
        setBusyMessage(null);
      }
    }
  };

  const handleApproveAndSend = async () => {
    if (!state.plan || !state.challenge) {
      dispatch({ type: "SET_ERROR", error: "Missing active step-up confirmation challenge." });
      return;
    }

    const instanceId = openInstanceRef.current;
    const reqSeq = ++requestSeqRef.current;
    const snapshotPlanId = state.plan.planId;
    const snapshotScanId = state.scan?.scanId;
    const snapshotServerId = state.serverId;
    const snapshotRecipient = state.recipient.trim();
    const snapshotSessionIds = [...state.sessionIds];
    const snapshotChallengeId = state.challenge.challengeId;
    const keptFlagsPayload = selectKeptFlagsPayload(state);

    setBusyMessage("Encrypting and sending share...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const confirmed = await rpc.confirmAction({
        challengeId: snapshotChallengeId,
        approved: true,
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }

      const result = await rpc.shareSendConfirm({
        planId: snapshotPlanId,
        ...(snapshotScanId ? { scanId: snapshotScanId } : {}),
        ...(snapshotServerId ? { serverId: snapshotServerId } : {}),
        ...(snapshotRecipient ? { recipient: snapshotRecipient } : {}),
        sessions: snapshotSessionIds,
        kept_flags: [...keptFlagsPayload],
        confirmToken: confirmed.confirmToken,
      });
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }

      dispatch({ type: "SENT", result });
      onCompleted?.(result);
    } catch (error) {
      if (openInstanceRef.current !== instanceId || requestSeqRef.current !== reqSeq) {
        return;
      }
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId && requestSeqRef.current === reqSeq) {
        setBusyMessage(null);
      }
    }
  };

  const handleCancelChallenge = async () => {
    const instanceId = openInstanceRef.current;
    if (state.challenge) {
      try {
        await rpc.confirmAction({
          challengeId: state.challenge.challengeId,
          approved: false,
        });
      } catch {
        // Best-effort cancellation on the server before returning to Review.
      }
    }
    if (openInstanceRef.current !== instanceId) return;
    dispatch({ type: "BACK" });
  };

  const handleCopyText = async (value: string, field: "code" | "url") => {
    const instanceId = openInstanceRef.current;
    try {
      await navigator.clipboard?.writeText(value);
      if (openInstanceRef.current !== instanceId) return;
      if (copyTimerRef.current !== null) {
        clearTimeout(copyTimerRef.current);
      }
      setCopiedField(field);
      copyTimerRef.current = setTimeout(() => {
        copyTimerRef.current = null;
        if (openInstanceRef.current === instanceId) {
          setCopiedField(null);
        }
      }, 2000);
    } catch {
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "SET_ERROR", error: "Clipboard write was blocked by the browser." });
    }
  };

  if (!open) {
    return null;
  }

  return (
    <div className="rh-modal-backdrop" role="presentation">
      <div
        className="rh-modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="rh-toolbar" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <div className="rh-stack" style={{ gap: "2px" }}>
            <h2 id={titleId} style={{ margin: 0, fontSize: "1.05rem" }}>
              Send Encrypted Share
            </h2>
            <span className="rh-muted">
              Ephemeral session state (cleared immediately on close)
            </span>
          </div>
          <button
            type="button"
            className="rh-btn rh-btn-ghost"
            onClick={handleClose}
            disabled={Boolean(busyMessage)}
            aria-label="Close send share dialog"
          >
            Close
          </button>
        </div>

        <nav className="rh-steps" aria-label="Send share steps">
          {SEND_STEP_ORDER.map((stepNumber) => {
            const isActive = state.step === stepNumber;
            const isDone = state.step > stepNumber;
            const classes = [
              "rh-step",
              isActive ? "rh-step-active" : "",
              isDone ? "rh-step-done" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <span key={stepNumber} className={classes} aria-current={isActive ? "step" : undefined}>
                {stepNumber}. {SEND_STEP_LABELS[stepNumber]}
              </span>
            );
          })}
        </nav>

        {state.error && (
          <div className="rh-error-banner" role="alert">
            {state.error}
          </div>
        )}

        {busyMessage && (
          <div className="rh-card">
            <span className="rh-muted">{busyMessage}</span>
          </div>
        )}

        {state.step === 1 && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <label className="rh-stack">
                <span>Share Server</span>
                <select
                  className="rh-select"
                  value={state.serverId ?? ""}
                  disabled={Boolean(busyMessage)}
                  onChange={(event) => {
                    requestSeqRef.current += 1;
                    dispatch({
                      type: "SET_SERVER",
                      serverId: event.target.value || null,
                    });
                  }}
                >
                  {servers.length === 0 && (
                    <option value="">Default server (rivethub.cloud)</option>
                  )}
                  {servers.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.label} ({formatServerKind(srv.kind)}): {srv.url}
                      {srv.isDefault ? " [Default]" : ""}
                    </option>
                  ))}
                </select>
              </label>

              {selectedServer && (
                <div className="rh-toolbar">
                  <span className="rh-badge rh-badge-accent">
                    {formatServerKind(selectedServer.kind)}
                  </span>
                  <span className="rh-badge">
                    {selectedServer.signedIn
                      ? `Signed in${selectedServer.username ? ` as ${selectedServer.username}` : ""}`
                      : "Not signed in"}
                  </span>
                  {selectedServer.tlsPinned && (
                    <span className="rh-badge">TLS Pinned</span>
                  )}
                </div>
              )}
            </div>

            <div className="rh-card rh-stack">
              <div className="rh-banner rh-banner-warn">
                Encrypted bearer share code: anyone with this code can decrypt and import it.
              </div>

              <label className="rh-stack">
                <span>Optional Share Label / Note (Bearer Access)</span>
                <input
                  type="text"
                  className="rh-input"
                  placeholder="Optional label or recipient note (e.g. Auth refactor handoff)"
                  value={state.recipient}
                  disabled={Boolean(busyMessage)}
                  onChange={(event) =>
                    dispatch({ type: "SET_RECIPIENT", recipient: event.target.value })
                  }
                />
                <span className="rh-muted">
                  Creates an encrypted bearer share on the selected server. Anyone holding the generated code or link can decrypt and import the selected sessions.
                </span>
              </label>
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                onClick={handleClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={!canEnterSendStep(state, 2) || Boolean(busyMessage)}
                onClick={() => dispatch({ type: "SET_STEP", step: 2 })}
              >
                Next: Select Sessions
              </button>
            </div>
          </div>
        )}

        {state.step === 2 && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <input
                  type="search"
                  className="rh-input"
                  placeholder="Filter sessions by title, project, or harness..."
                  value={sessionFilter}
                  disabled={Boolean(busyMessage)}
                  onChange={(event) => setSessionFilter(event.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="rh-btn rh-btn-ghost"
                  onClick={() => {
                    requestSeqRef.current += 1;
                    dispatch({
                      type: "SET_SESSIONS",
                      sessionIds: sessions.map((item) => item.id),
                    });
                  }}
                  disabled={sessions.length === 0 || Boolean(busyMessage)}
                >
                  Select All
                </button>
                <button
                  type="button"
                  className="rh-btn rh-btn-ghost"
                  onClick={() => {
                    requestSeqRef.current += 1;
                    dispatch({ type: "SET_SESSIONS", sessionIds: [] });
                  }}
                  disabled={state.sessionIds.length === 0 || Boolean(busyMessage)}
                >
                  Clear
                </button>
              </div>

              <div className="rh-muted">
                {state.sessionIds.length} session(s) selected
              </div>

              {sessions.length === 0 ? (
                <div className="rh-empty">No matching sessions found.</div>
              ) : (
                <div className="rh-list" style={{ maxHeight: "220px", overflowY: "auto" }}>
                  {sessions.map((session) => {
                    const checked = state.sessionIds.includes(session.id);
                    return (
                      <label
                        key={session.id}
                        className={checked ? "rh-row rh-row-selected" : "rh-row"}
                        style={{ cursor: busyMessage ? "default" : "pointer" }}
                      >
                        <div className="rh-toolbar" style={{ alignItems: "flex-start" }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={Boolean(busyMessage)}
                            onChange={() => {
                              requestSeqRef.current += 1;
                              dispatch({
                                type: "TOGGLE_SESSION",
                                sessionId: session.id,
                              });
                            }}
                          />
                          <div className="rh-stack" style={{ gap: "2px" }}>
                            <strong>{session.title ?? session.id}</strong>
                            <span className="rh-muted">
                              {session.harness}
                              {session.project ? ` · ${session.project}` : ""}
                              {session.messageCount !== undefined
                                ? ` · ${session.messageCount} msgs`
                                : ""}
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rh-card rh-stack">
              <label
                className="rh-toolbar"
                style={{ cursor: busyMessage ? "default" : "pointer" }}
              >
                <input
                  type="checkbox"
                  checked={state.includeArtifacts}
                  disabled={Boolean(busyMessage)}
                  onChange={(event) => {
                    requestSeqRef.current += 1;
                    dispatch({
                      type: "SET_INCLUDE_ARTIFACTS",
                      includeArtifacts: event.target.checked,
                    });
                  }}
                />
                <span>Include raw tool outputs</span>
              </label>
              <span className="rh-muted">
                Stripped by default so command and tool output payloads are omitted unless explicitly included.
              </span>
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                onClick={() => dispatch({ type: "BACK" })}
                disabled={Boolean(busyMessage)}
              >
                Back
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={state.sessionIds.length === 0 || Boolean(busyMessage)}
                onClick={() => void handlePlanAndScan()}
              >
                Next: Run Privacy Scan
              </button>
            </div>
          </div>
        )}

        {state.step === 3 && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <div className="rh-toolbar">
                  {state.scan?.clean ? (
                    <span className="rh-badge rh-badge-accent">Clean Scan</span>
                  ) : (
                    <span className="rh-badge rh-badge-warn">
                      {state.scan?.findings.length ?? 0} Finding(s)
                    </span>
                  )}
                  <span className="rh-badge">{redactedCount} Redacted</span>
                  {keptCount > 0 && (
                    <span className="rh-badge rh-badge-warn">{keptCount} Kept</span>
                  )}
                </div>
              </div>

              {state.scan && !state.scan.clean && state.scan.findings.length === 0 ? (
                <div className="rh-banner rh-banner-warn">
                  Privacy scanner did not run (model not configured). Review selected sessions carefully before sending.
                </div>
              ) : !state.scan || state.scan.findings.length === 0 ? (
                <div className="rh-empty">
                  No sensitive items detected in the selected sessions.
                </div>
              ) : (
                <div className="rh-list" style={{ maxHeight: "240px", overflowY: "auto" }}>
                  {state.scan.findings.map((finding) => {
                    const kept = isFindingKept(state, finding.sessionId, finding.id);
                    return (
                      <div key={`${finding.sessionId}:${finding.id}`} className="rh-row">
                        <div className="rh-stack" style={{ flex: 1, gap: "4px" }}>
                          <div className="rh-toolbar">
                            <span className={severityBadgeClass(finding.severity)}>
                              {finding.severity}
                            </span>
                            <span className="rh-badge">{finding.category}</span>
                            <span className="rh-muted rh-mono">{finding.sessionId}</span>
                          </div>
                          <div className="rh-mono">{finding.preview}</div>
                        </div>
                        <button
                          type="button"
                          className={kept ? "rh-btn rh-btn-danger" : "rh-btn"}
                          disabled={Boolean(busyMessage)}
                          onClick={() =>
                            dispatch({
                              type: "TOGGLE_KEEP_FINDING",
                              sessionId: finding.sessionId,
                              findingId: finding.id,
                            })
                          }
                        >
                          {kept ? "Keep (Override)" : "Redact (Default)"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="rh-toolbar" style={{ alignItems: "flex-end" }}>
                <label className="rh-stack" style={{ flex: 1 }}>
                  <span className="rh-muted">Extra redaction patterns (comma-separated)</span>
                  <input
                    type="text"
                    className="rh-input"
                    placeholder="Optional extra terms to redact..."
                    value={extraRedactionsText}
                    disabled={Boolean(busyMessage)}
                    onChange={(event) => setExtraRedactionsText(event.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="rh-btn"
                  onClick={() => void handleRescan()}
                  disabled={!state.plan || Boolean(busyMessage)}
                >
                  Re-scan
                </button>
              </div>
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                onClick={() => dispatch({ type: "BACK" })}
                disabled={Boolean(busyMessage)}
              >
                Back
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={!canEnterSendStep(state, 4) || Boolean(busyMessage)}
                onClick={() => dispatch({ type: "SET_STEP", step: 4 })}
              >
                Next: Review Share
              </button>
            </div>
          </div>
        )}

        {state.step === 4 && state.plan && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Share Plan Summary</strong>
                <span className="rh-badge rh-badge-accent">Bearer Share</span>
              </div>

              <div className="rh-banner rh-banner-warn">
                Encrypted bearer share code: anyone with the resulting code can decrypt and import these sessions.
              </div>

              <div className="rh-stack" style={{ gap: "6px" }}>
                <div>
                  <span className="rh-muted">Server: </span>
                  <span className="rh-mono">
                    {selectedServer ? `${selectedServer.label} (${selectedServer.url})` : "Default"}
                  </span>
                </div>
                <div>
                  <span className="rh-muted">Share Note: </span>
                  <span>
                    {state.recipient.trim() || "Anyone with the bearer share code"}
                  </span>
                </div>
                <div>
                  <span className="rh-muted">Sessions: </span>
                  <span>
                    {state.plan.sessionCount} ({formatBytes(state.plan.estimatedBytes)})
                  </span>
                </div>
                <div>
                  <span className="rh-muted">Raw tool outputs: </span>
                  <span>{state.includeArtifacts ? "Included" : "Stripped"}</span>
                </div>
                <div>
                  <span className="rh-muted">Expiration: </span>
                  <span>Server default expiry</span>
                </div>
                <div className="rh-toolbar">
                  <span className="rh-badge">{redactedCount} redacted</span>
                  <span
                    className={
                      keptCount > 0 ? "rh-badge rh-badge-warn" : "rh-badge rh-badge-accent"
                    }
                  >
                    {keptCount} kept flag(s)
                  </span>
                </div>
              </div>

              {state.plan.warnings.length > 0 && (
                <div className="rh-panel rh-stack">
                  <strong>Warnings</strong>
                  {state.plan.warnings.map((warning, index) => (
                    <div key={index} className="rh-muted">
                      • {warning}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                onClick={() => dispatch({ type: "BACK" })}
                disabled={Boolean(busyMessage)}
              >
                Back
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={Boolean(busyMessage)}
                onClick={() => void handlePrepareConfirmation()}
              >
                Next: Step-Up Confirmation
              </button>
            </div>
          </div>
        )}

        {state.step === 5 && state.challenge && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Step-Up Confirmation Required</strong>
                <span className="rh-badge rh-badge-warn">{state.challenge.action}</span>
              </div>
              <div className="rh-banner rh-banner-warn">
                This generates an encrypted bearer share code. Only share it with intended recipients.
              </div>
              <p style={{ margin: 0 }}>{state.challenge.summary}</p>
              <div className="rh-code-box rh-stack" style={{ gap: "4px" }}>
                <span className="rh-mono">Challenge: {state.challenge.challengeId}</span>
                <span className="rh-mono">Params Hash: {state.challenge.paramsHash}</span>
                <span className="rh-muted">Expires: {state.challenge.expiresAt}</span>
              </div>
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                disabled={Boolean(busyMessage)}
                onClick={() => void handleCancelChallenge()}
              >
                Cancel Challenge
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={Boolean(busyMessage)}
                onClick={() => void handleApproveAndSend()}
              >
                Approve &amp; Send Encrypted Share
              </button>
            </div>
          </div>
        )}

        {state.step === 6 && state.result && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Encrypted Share Sent</strong>
                <span className="rh-badge rh-badge-accent">Complete</span>
              </div>

              <div className="rh-stack" style={{ gap: "6px" }}>
                <div>
                  <span className="rh-muted">Share ID: </span>
                  <span className="rh-mono">{state.result.shareId}</span>
                </div>
                <div>
                  <span className="rh-muted">Recipients: </span>
                  <span>{state.result.recipientSummary}</span>
                </div>
                {state.result.expiresAt && (
                  <div>
                    <span className="rh-muted">Expires At: </span>
                    <span>{state.result.expiresAt}</span>
                  </div>
                )}
              </div>

              <div className="rh-stack" style={{ gap: "6px" }}>
                <span className="rh-muted">Share Code</span>
                <div className="rh-toolbar">
                  <div className="rh-code-box rh-mono" style={{ flex: 1 }}>
                    {state.result.shareCode}
                  </div>
                  <button
                    type="button"
                    className="rh-btn"
                    onClick={() => void handleCopyText(state.result!.shareCode, "code")}
                  >
                    {copiedField === "code" ? "Copied" : "Copy Code"}
                  </button>
                </div>
              </div>

              {state.result.shareUrl && (
                <div className="rh-stack" style={{ gap: "6px" }}>
                  <span className="rh-muted">Share URL</span>
                  <div className="rh-toolbar">
                    <div className="rh-code-box rh-mono" style={{ flex: 1 }}>
                      {state.result.shareUrl}
                    </div>
                    <button
                      type="button"
                      className="rh-btn"
                      onClick={() => void handleCopyText(state.result!.shareUrl!, "url")}
                    >
                      {copiedField === "url" ? "Copied" : "Copy URL"}
                    </button>
                  </div>
                </div>
              )}

              <span className="rh-muted">
                This share code is kept only in memory and will be cleared when you close this dialog.
              </span>
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                onClick={handleClose}
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
