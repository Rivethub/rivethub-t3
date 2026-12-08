import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState } from "react";
import type { ShareServerEntry } from "../../rpc/contract.ts";
import { parseRhRpcError, redactSensitiveText } from "../../rpc/errors.ts";
import {
  createInitialReceiveState,
  detectServerIdFromShareInput,
  RECEIVE_STEP_LABELS,
  RECEIVE_STEP_ORDER,
  receiveReducer,
} from "../../share/receiveModel.ts";
import type { ReceiveOverlayProps } from "./types.ts";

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

function formatSafeError(error: unknown): string {
  const parsed = parseRhRpcError(error);
  return redactSensitiveText(parsed.message);
}

export function ReceiveOverlay({
  open,
  rpc,
  initialCodeOrUrl,
  initialServerId,
  onClose,
  onImported,
}: ReceiveOverlayProps) {
  const titleId = useId();
  const [state, dispatch] = useReducer(receiveReducer, undefined, createInitialReceiveState);
  const [servers, setServers] = useState<readonly ShareServerEntry[]>([]);
  const [busyMessage, setBusyMessage] = useState<string | null>(null);

  const openInstanceRef = useRef(0);

  const wipeLocalEphemeralState = useCallback(() => {
    setServers([]);
    setBusyMessage(null);
  }, []);

  const handleClose = useCallback(() => {
    openInstanceRef.current += 1;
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
    if (!open) {
      dispatch({ type: "RESET_CLOSE" });
      wipeLocalEphemeralState();
      return;
    }

    const instanceId = openInstanceRef.current;
    dispatch({
      type: "OPEN",
      serverId: initialServerId ?? null,
      shareCodeOrUrl: initialCodeOrUrl ?? "",
    });

    let cancelled = false;
    void rpc
      .shareServers()
      .then((res) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        setServers(res.servers);
      })
      .catch((error) => {
        if (cancelled || openInstanceRef.current !== instanceId) return;
        dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
      });

    return () => {
      cancelled = true;
      openInstanceRef.current += 1;
    };
  }, [open, initialCodeOrUrl, initialServerId, rpc, wipeLocalEphemeralState]);

  const detectedServerId = useMemo(
    () => detectServerIdFromShareInput(state.shareCodeOrUrl, servers),
    [state.shareCodeOrUrl, servers],
  );

  const effectiveServerId = state.serverId ?? detectedServerId;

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

  const handlePasteFromClipboard = async () => {
    const instanceId = openInstanceRef.current;
    try {
      const text = await navigator.clipboard?.readText();
      if (openInstanceRef.current !== instanceId) return;
      if (text) {
        dispatch({ type: "SET_CODE", shareCodeOrUrl: text.trim() });
      }
    } catch {
      if (openInstanceRef.current !== instanceId) return;
      dispatch({
        type: "SET_ERROR",
        error: "Unable to read clipboard. Paste the share code or URL manually.",
      });
    }
  };

  const handleInspect = async () => {
    const trimmed = state.shareCodeOrUrl.trim();
    if (!trimmed) {
      dispatch({ type: "SET_ERROR", error: "Enter a share code or share URL to inspect." });
      return;
    }

    const instanceId = openInstanceRef.current;
    const srvId = effectiveServerId ?? null;
    setBusyMessage("Fetching and verifying encrypted share manifest...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const inspect = await rpc.shareReceiveInspect({
        ...(srvId ? { serverId: srvId } : {}),
        shareCodeOrUrl: trimmed,
      });
      if (openInstanceRef.current !== instanceId) return;
      dispatch({
        type: "INSPECTED",
        inspect,
        shareCodeOrUrl: trimmed,
        serverId: srvId,
      });
    } catch (error) {
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId) {
        setBusyMessage(null);
      }
    }
  };

  const handlePrepareImportChallenge = async () => {
    if (!state.inspect) return;
    const instanceId = openInstanceRef.current;
    const manifest = state.inspect.manifest;
    const code = state.inspectedCodeOrUrl ?? state.shareCodeOrUrl.trim();
    const srvId = state.inspectedServerId ?? null;

    setBusyMessage("Preparing step-up confirmation for import...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const challenge = await rpc.prepareAction({
        action: "share.receiveImport",
        summary: `Import ${manifest.sessionCount} session(s) from ${manifest.sender ?? state.inspect.serverUrl}`,
        params: {
          inspectId: state.inspect.inspectId,
          ...(srvId ? { serverId: srvId } : {}),
          shareCodeOrUrl: code,
        },
      });
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "CHALLENGE_READY", challenge });
    } catch (error) {
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId) {
        setBusyMessage(null);
      }
    }
  };

  const handleApproveAndImport = async () => {
    if (!state.inspect || !state.challenge) return;
    const instanceId = openInstanceRef.current;
    const inspectId = state.inspect.inspectId;
    const challengeId = state.challenge.challengeId;
    const code = state.inspectedCodeOrUrl ?? state.shareCodeOrUrl.trim();
    const srvId = state.inspectedServerId ?? null;

    setBusyMessage("Decrypting and importing sessions...");
    dispatch({ type: "SET_ERROR", error: null });
    try {
      const confirmed = await rpc.confirmAction({
        challengeId,
        approved: true,
      });
      if (openInstanceRef.current !== instanceId) return;
      const result = await rpc.shareReceiveImport({
        inspectId,
        ...(srvId ? { serverId: srvId } : {}),
        shareCodeOrUrl: code,
        confirmToken: confirmed.confirmToken,
      });
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "IMPORTED", result });
      onImported?.(result);
    } catch (error) {
      if (openInstanceRef.current !== instanceId) return;
      dispatch({ type: "SET_ERROR", error: formatSafeError(error) });
    } finally {
      if (openInstanceRef.current === instanceId) {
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
        // Best-effort cancellation.
      }
    }
    if (openInstanceRef.current !== instanceId) return;
    dispatch({ type: "SET_TARGET_SPACE", targetSpaceId: null });
  };

  const detectedServer = useMemo(
    () => servers.find((srv) => srv.id === detectedServerId) ?? null,
    [servers, detectedServerId],
  );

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
              Receive Encrypted Share
            </h2>
            <span className="rh-muted">
              Share codes and tokens stay in memory only and clear on close
            </span>
          </div>
          <button
            type="button"
            className="rh-btn rh-btn-ghost"
            onClick={handleClose}
            disabled={Boolean(busyMessage)}
            aria-label="Close receive share dialog"
          >
            Close
          </button>
        </div>

        <nav className="rh-steps" aria-label="Receive share steps">
          {RECEIVE_STEP_ORDER.map((stepNumber) => {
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
                {stepNumber}. {RECEIVE_STEP_LABELS[stepNumber]}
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
                  onChange={(event) =>
                    dispatch({
                      type: "SET_SERVER",
                      serverId: event.target.value || null,
                    })
                  }
                >
                  <option value="">Auto-detect from URL (or default server)</option>
                  {servers.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.label} ({formatServerKind(srv.kind)}): {srv.url}
                    </option>
                  ))}
                </select>
              </label>

              <label className="rh-stack">
                <span>Share Code or Share URL</span>
                <div className="rh-toolbar">
                  <input
                    type="text"
                    className="rh-input rh-mono"
                    placeholder="Paste share code or https://rivethub.cloud/s/..."
                    value={state.shareCodeOrUrl}
                    disabled={Boolean(busyMessage)}
                    onChange={(event) =>
                      dispatch({
                        type: "SET_CODE",
                        shareCodeOrUrl: event.target.value,
                      })
                    }
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="rh-btn"
                    disabled={Boolean(busyMessage)}
                    onClick={() => void handlePasteFromClipboard()}
                  >
                    Paste
                  </button>
                </div>
              </label>

              {!state.serverId && detectedServer && (
                <div className="rh-toolbar">
                  <span className="rh-badge rh-badge-accent">
                    Auto-detected: {detectedServer.label} ({formatServerKind(detectedServer.kind)})
                  </span>
                </div>
              )}
            </div>

            <div className="rh-toolbar" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                disabled={Boolean(busyMessage)}
                onClick={handleClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={!state.shareCodeOrUrl.trim() || Boolean(busyMessage)}
                onClick={() => void handleInspect()}
              >
                Inspect Share
              </button>
            </div>
          </div>
        )}

        {state.step === 2 && state.inspect && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Sender Provenance &amp; Key Fingerprint</strong>
                <span
                  className={
                    state.inspect.manifest.verified
                      ? "rh-badge rh-badge-accent"
                      : "rh-badge rh-badge-warn"
                  }
                >
                  {state.inspect.manifest.verified
                    ? "Verified Sender"
                    : "Unverified Sender"}
                </span>
              </div>

              <div className="rh-stack" style={{ gap: "4px" }}>
                <div>
                  <span className="rh-muted">Sender: </span>
                  <span>{state.inspect.manifest.sender ?? "Unknown sender"}</span>
                </div>
                {state.inspect.manifest.senderFingerprint && (
                  <div>
                    <span className="rh-muted">Fingerprint: </span>
                    <span className="rh-mono">
                      {state.inspect.manifest.senderFingerprint}
                    </span>
                  </div>
                )}
                <div>
                  <span className="rh-muted">Server: </span>
                  <span className="rh-mono">{state.inspect.manifest.serverUrl}</span>
                </div>
                {state.inspect.manifest.label && (
                  <div>
                    <span className="rh-muted">Label: </span>
                    <span>{state.inspect.manifest.label}</span>
                  </div>
                )}
                {state.inspect.manifest.expiresAt && (
                  <div>
                    <span className="rh-muted">Expires: </span>
                    <span>{state.inspect.manifest.expiresAt}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Included Sessions ({state.inspect.manifest.sessionCount})</strong>
              </div>

              {state.inspect.manifest.sessions.length === 0 ? (
                <div className="rh-empty">No session details listed in manifest.</div>
              ) : (
                <div className="rh-list" style={{ maxHeight: "180px", overflowY: "auto" }}>
                  {state.inspect.manifest.sessions.map((session) => (
                    <div key={session.id} className="rh-row">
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
                  ))}
                </div>
              )}
            </div>

            {state.challenge && (
              <div className="rh-panel rh-stack">
                <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                  <strong>Step-Up Import Confirmation</strong>
                  <span className="rh-badge rh-badge-warn">{state.challenge.action}</span>
                </div>
                <p style={{ margin: 0 }}>{state.challenge.summary}</p>
                <div className="rh-code-box rh-stack" style={{ gap: "4px" }}>
                  <span className="rh-mono">Challenge: {state.challenge.challengeId}</span>
                  <span className="rh-mono">Params Hash: {state.challenge.paramsHash}</span>
                  <span className="rh-muted">Expires: {state.challenge.expiresAt}</span>
                </div>
              </div>
            )}

            <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
              <button
                type="button"
                className="rh-btn rh-btn-ghost"
                disabled={Boolean(busyMessage)}
                onClick={() => dispatch({ type: "SET_STEP", step: 1 })}
              >
                Back
              </button>

              {state.challenge ? (
                <div className="rh-toolbar">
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
                    onClick={() => void handleApproveAndImport()}
                  >
                    Approve &amp; Import Sessions
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="rh-btn rh-btn-primary"
                  disabled={Boolean(busyMessage)}
                  onClick={() => void handlePrepareImportChallenge()}
                >
                  Prepare Import Confirmation
                </button>
              )}
            </div>
          </div>
        )}

        {state.step === 3 && state.result && (
          <div className="rh-stack">
            <div className="rh-card rh-stack">
              <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                <strong>Share Imported</strong>
                <span className="rh-badge rh-badge-accent">
                  {state.result.importedCount} session(s)
                </span>
              </div>

              {state.result.label && (
                <div>
                  <span className="rh-muted">Label: </span>
                  <span>{state.result.label}</span>
                </div>
              )}

              {state.result.importedSessionIds.length === 0 ? (
                <div className="rh-empty">No imported session IDs returned.</div>
              ) : (
                <div className="rh-list">
                  {state.result.importedSessionIds.map((sessionId) => (
                    <div key={sessionId} className="rh-row">
                      <span className="rh-mono">{sessionId}</span>
                      {rpc.openSession && (
                        <button
                          type="button"
                          className="rh-btn rh-btn-primary"
                          onClick={() => {
                            rpc.openSession?.(sessionId);
                            handleClose();
                          }}
                        >
                          Open Session
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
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
