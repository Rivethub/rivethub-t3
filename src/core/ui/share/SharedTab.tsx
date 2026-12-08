import { type FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type {
  ShareServerEntry,
  ShareServerKind,
  ShareSpaceDetailResponse,
  ShareSpaceSummary,
  ShareStatusResponse,
} from "../../rpc/contract.ts";
import { parseRhRpcError, redactSensitiveText } from "../../rpc/errors.ts";
import { ReceiveOverlay } from "./ReceiveOverlay.tsx";
import { SendOverlay } from "./SendOverlay.tsx";
import type { SharedTabProps } from "./types.ts";

function formatServerKind(kind: ShareServerKind): string {
  switch (kind) {
    case "cloud":
      return "Cloud";
    case "enterprise":
      return "Enterprise Cloud";
    case "team":
      return "Team Server";
  }
}

function formatSafeError(error: unknown): string {
  const parsed = parseRhRpcError(error);
  return redactSensitiveText(parsed.message);
}

export function SharedTab({
  rpc,
  preselectedSessionIds,
  initialOverlay = null,
  initialShareCode = null,
  onOverlayClosed,
}: SharedTabProps) {
  const [status, setStatus] = useState<ShareStatusResponse | null>(null);
  const [servers, setServers] = useState<readonly ShareServerEntry[]>([]);
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);
  const [spaces, setSpaces] = useState<readonly ShareSpaceSummary[]>([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);
  const [spaceDetail, setSpaceDetail] = useState<ShareSpaceDetailResponse | null>(null);

  const [loadingOverview, setLoadingOverview] = useState(false);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  // Inline "Add Share Server" drawer state
  const [showAddServer, setShowAddServer] = useState(false);
  const [newServerUrl, setNewServerUrl] = useState("");
  const [newServerLabel, setNewServerLabel] = useState("");
  const [newServerKind, setNewServerKind] = useState<ShareServerKind>("enterprise");
  const [addingServer, setAddingServer] = useState(false);

  // In-root overlay state
  const [activeOverlay, setActiveOverlay] = useState<"send" | "receive" | null>(initialOverlay);
  const [sendTargetSpaceId, setSendTargetSpaceId] = useState<string | null>(null);
  const [receiveSeedCode, setReceiveSeedCode] = useState<string | null>(initialShareCode);

  useEffect(() => {
    if (initialOverlay) {
      setActiveOverlay(initialOverlay);
    }
  }, [initialOverlay]);

  useEffect(() => {
    if (initialShareCode) {
      setReceiveSeedCode(initialShareCode);
    }
  }, [initialShareCode]);

  const loadOverview = useCallback(async (signal: { cancelled: boolean }) => {
    setLoadingOverview(true);
    setError(null);
    try {
      const [statusRes, serversRes] = await Promise.all([
        rpc.shareStatus(),
        rpc.shareServers(),
      ]);
      if (signal.cancelled) return;
      setStatus(statusRes);
      const nextServers =
        serversRes.servers.length > 0 ? serversRes.servers : statusRes.servers;
      setServers(nextServers);
      setSelectedServerId((prev) => {
        if (prev && nextServers.some((srv) => srv.id === prev)) {
          return prev;
        }
        const preferred =
          nextServers.find((srv) => srv.isDefault) ?? nextServers[0] ?? null;
        return preferred ? preferred.id : null;
      });
    } catch (err) {
      if (signal.cancelled) return;
      setError(formatSafeError(err));
    } finally {
      if (!signal.cancelled) setLoadingOverview(false);
    }
  }, [rpc]);

  useEffect(() => {
    const signal = { cancelled: false };
    void loadOverview(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadOverview, refreshTick]);

  useEffect(() => {
    let cancelled = false;
    setLoadingSpaces(true);
    void rpc
      .shareSpaces(selectedServerId ? { serverId: selectedServerId } : undefined)
      .then((res) => {
        if (cancelled) return;
        setSpaces(res.spaces);
        setSelectedSpaceId((prev) => {
          if (prev && res.spaces.some((sp) => sp.id === prev)) {
            return prev;
          }
          return res.spaces[0]?.id ?? null;
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(formatSafeError(err));
        setSpaces([]);
        setSelectedSpaceId(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingSpaces(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rpc, selectedServerId, refreshTick]);

  useEffect(() => {
    if (!selectedSpaceId) {
      setSpaceDetail(null);
      return;
    }

    let cancelled = false;
    setLoadingDetail(true);
    void rpc
      .shareSpaceDetail({
        spaceId: selectedSpaceId,
        ...(selectedServerId ? { serverId: selectedServerId } : {}),
      })
      .then((detail) => {
        if (cancelled) return;
        setSpaceDetail(detail);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(formatSafeError(err));
        setSpaceDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rpc, selectedSpaceId, selectedServerId, refreshTick]);

  const activeServer = useMemo(
    () => servers.find((srv) => srv.id === selectedServerId) ?? null,
    [servers, selectedServerId],
  );

  const handleAddServer = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedUrl = newServerUrl.trim();
    if (!trimmedUrl) {
      setError("Enter a share server URL (e.g. https://hub.example.com).");
      return;
    }

    setAddingServer(true);
    setError(null);
    try {
      const added = await rpc.shareServerAdd({
        url: trimmedUrl,
        ...(newServerLabel.trim() ? { label: newServerLabel.trim() } : {}),
        kind: newServerKind,
      });
      setServers((prev) => {
        const filtered = prev.filter((item) => item.id !== added.server.id);
        return [...filtered, added.server];
      });
      setSelectedServerId(added.server.id);
      setNewServerUrl("");
      setNewServerLabel("");
      setShowAddServer(false);
      setRefreshTick((tick) => tick + 1);
    } catch (err) {
      setError(formatSafeError(err));
    } finally {
      setAddingServer(false);
    }
  };

  const handleOpenSend = (spaceId: string | null = null) => {
    setSendTargetSpaceId(spaceId);
    setActiveOverlay("send");
  };

  const handleOpenReceive = () => {
    setReceiveSeedCode(null);
    setActiveOverlay("receive");
  };

  const handleCloseOverlay = () => {
    setActiveOverlay(null);
    setSendTargetSpaceId(null);
    setReceiveSeedCode(null);
    onOverlayClosed?.();
  };

  return (
    <div className="rh-stack">
      <div className="rh-toolbar" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <div className="rh-toolbar">
          <button
            type="button"
            className="rh-btn rh-btn-primary"
            onClick={() => handleOpenSend(selectedSpaceId)}
          >
            Send Encrypted Share
          </button>
          <button
            type="button"
            className="rh-btn"
            onClick={handleOpenReceive}
          >
            Receive Share
          </button>
        </div>

        <button
          type="button"
          className="rh-btn rh-btn-ghost"
          onClick={() => setRefreshTick((tick) => tick + 1)}
          disabled={loadingOverview || loadingSpaces}
        >
          {loadingOverview ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rh-error-banner" role="alert">
          {error}
        </div>
      )}

      {/* Identity & Server Switcher */}
      <section className="rh-card rh-stack" aria-label="Identity and share servers">
        <div className="rh-toolbar" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
          <div className="rh-stack" style={{ gap: "2px" }}>
            <div className="rh-toolbar">
              <strong>Sharing Identity</strong>
              <span
                className={
                  status?.signedIn ? "rh-badge rh-badge-accent" : "rh-badge rh-badge-warn"
                }
              >
                {status?.signedIn ? "Signed In" : "Not Signed In"}
              </span>
              {status && (
                <span className="rh-badge">
                  {status.activeKeys} key(s) · {status.spacesCount} space(s)
                </span>
              )}
            </div>
            {status?.identity ? (
              <span className="rh-muted">
                {status.identity.displayName
                  ? `${status.identity.displayName} (${status.identity.handle})`
                  : status.identity.handle}
                {status.identity.serverUrl ? ` · ${status.identity.serverUrl}` : ""}
              </span>
            ) : (
              <span className="rh-muted">
                Sign in with <span className="rh-mono">rh share login</span> to send or join encrypted Hub Spaces.
              </span>
            )}
          </div>

          <button
            type="button"
            className="rh-btn rh-btn-ghost"
            onClick={() => setShowAddServer((prev) => !prev)}
          >
            {showAddServer ? "Hide Server Form" : "Add Share Server"}
          </button>
        </div>

        {showAddServer && (
          <form className="rh-panel rh-stack" onSubmit={(event) => void handleAddServer(event)}>
            <strong>Add Self-Hosted or Team Share Server</strong>
            <div className="rh-toolbar" style={{ flexWrap: "wrap", alignItems: "flex-end" }}>
              <label className="rh-stack" style={{ flex: 2, minWidth: "200px" }}>
                <span className="rh-muted">Server URL</span>
                <input
                  type="url"
                  className="rh-input rh-mono"
                  placeholder="https://rivethub.internal.example.com"
                  value={newServerUrl}
                  onChange={(event) => setNewServerUrl(event.target.value)}
                  required
                />
              </label>
              <label className="rh-stack" style={{ flex: 1, minWidth: "140px" }}>
                <span className="rh-muted">Label (optional)</span>
                <input
                  type="text"
                  className="rh-input"
                  placeholder="Acme Enterprise Hub"
                  value={newServerLabel}
                  onChange={(event) => setNewServerLabel(event.target.value)}
                />
              </label>
              <label className="rh-stack" style={{ minWidth: "150px" }}>
                <span className="rh-muted">Server Kind</span>
                <select
                  className="rh-select"
                  value={newServerKind}
                  onChange={(event) =>
                    setNewServerKind(event.target.value as ShareServerKind)
                  }
                >
                  <option value="cloud">Cloud (rivethub.cloud)</option>
                  <option value="enterprise">Enterprise Cloud</option>
                  <option value="team">Internal Team Server</option>
                </select>
              </label>
              <button
                type="submit"
                className="rh-btn rh-btn-primary"
                disabled={addingServer}
              >
                {addingServer ? "Adding..." : "Save Server"}
              </button>
            </div>
          </form>
        )}

        <div className="rh-list" aria-label="Configured share servers">
          {servers.length === 0 ? (
            <div className="rh-empty">
              No share servers configured yet. Add rivethub.cloud, an enterprise cloud, or an internal Team server.
            </div>
          ) : (
            servers.map((server) => {
              const selected = server.id === selectedServerId;
              return (
                <button
                  key={server.id}
                  type="button"
                  className={selected ? "rh-row rh-row-selected" : "rh-row"}
                  onClick={() => setSelectedServerId(server.id)}
                >
                  <div className="rh-stack" style={{ textAlign: "left", gap: "2px" }}>
                    <div className="rh-toolbar">
                      <strong>{server.label}</strong>
                      <span className="rh-badge rh-badge-accent">
                        {formatServerKind(server.kind)}
                      </span>
                      {server.isDefault && <span className="rh-badge">Default</span>}
                      {server.tlsPinned && <span className="rh-badge">TLS Pinned</span>}
                    </div>
                    <span className="rh-muted rh-mono">{server.url}</span>
                  </div>

                  <span className="rh-badge">
                    {server.signedIn
                      ? server.username ?? "Connected"
                      : "Signed Out"}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Hub Spaces Master-Detail Browser */}
      <section
        aria-label="Hub Spaces browser"
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(220px, 1fr) minmax(300px, 2fr)",
          gap: "12px",
          alignItems: "start",
        }}
      >
        <div className="rh-panel rh-stack">
          <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
            <strong>
              Hub Spaces{activeServer ? ` · ${activeServer.label}` : ""}
            </strong>
            <span className="rh-badge">{spaces.length}</span>
          </div>

          {loadingSpaces ? (
            <div className="rh-muted">Loading spaces...</div>
          ) : spaces.length === 0 ? (
            <div className="rh-empty">
              No Hub Spaces found on this server.
            </div>
          ) : (
            <div className="rh-list">
              {spaces.map((space) => {
                const selected = space.id === selectedSpaceId;
                return (
                  <button
                    key={space.id}
                    type="button"
                    className={selected ? "rh-row rh-row-selected" : "rh-row"}
                    onClick={() => setSelectedSpaceId(space.id)}
                  >
                    <div className="rh-stack" style={{ textAlign: "left", gap: "2px" }}>
                      <strong>{space.name}</strong>
                      {space.description && (
                        <span className="rh-muted">{space.description}</span>
                      )}
                      <span className="rh-muted">
                        {space.memberCount} member(s) · {space.itemCount} item(s)
                      </span>
                    </div>
                    <span className="rh-badge">{space.role}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rh-panel rh-stack">
          {!selectedSpaceId ? (
            <div className="rh-empty">
              Select a Hub Space to view its members, verified key fingerprints, and shared items.
            </div>
          ) : loadingDetail ? (
            <div className="rh-muted">Loading space details...</div>
          ) : !spaceDetail ? (
            <div className="rh-empty">Unable to load details for this Hub Space.</div>
          ) : (
            <>
              <div className="rh-toolbar" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <div className="rh-stack" style={{ gap: "2px" }}>
                  <div className="rh-toolbar">
                    <strong>{spaceDetail.space.name}</strong>
                    <span className="rh-badge rh-badge-accent">
                      {spaceDetail.space.role}
                    </span>
                  </div>
                  {spaceDetail.space.description && (
                    <span className="rh-muted">{spaceDetail.space.description}</span>
                  )}
                </div>

                <button
                  type="button"
                  className="rh-btn rh-btn-primary"
                  onClick={() => handleOpenSend(spaceDetail.space.id)}
                >
                  Send to This Space
                </button>
              </div>

              <div className="rh-card rh-stack">
                <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                  <strong>Members &amp; Key Fingerprints</strong>
                  <span className="rh-badge">{spaceDetail.members.length}</span>
                </div>

                {spaceDetail.members.length === 0 ? (
                  <div className="rh-empty">No members listed for this space.</div>
                ) : (
                  <div className="rh-list">
                    {spaceDetail.members.map((member) => (
                      <div key={member.handle} className="rh-row">
                        <div className="rh-stack" style={{ gap: "2px" }}>
                          <strong>{member.handle}</strong>
                          <span className="rh-muted rh-mono">
                            {member.keyFingerprint ?? "No key fingerprint published"}
                          </span>
                        </div>
                        <span className="rh-badge">{member.role}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rh-card rh-stack">
                <div className="rh-toolbar" style={{ justifyContent: "space-between" }}>
                  <strong>Shared Items</strong>
                  <span className="rh-badge">{spaceDetail.items.length}</span>
                </div>

                {spaceDetail.items.length === 0 ? (
                  <div className="rh-empty">
                    No shared items in this space yet. Use &ldquo;Send to This Space&rdquo; to share encrypted sessions.
                  </div>
                ) : (
                  <div className="rh-list">
                    {spaceDetail.items.map((item) => (
                      <div key={item.id} className="rh-row">
                        <div className="rh-stack" style={{ gap: "3px", flex: 1 }}>
                          <div className="rh-toolbar">
                            <strong>{item.title}</strong>
                            <span className="rh-badge">{item.kind}</span>
                          </div>
                          {item.summary && (
                            <span className="rh-muted">{item.summary}</span>
                          )}
                          <span className="rh-muted">
                            {item.author ? `By ${item.author}` : "Unknown author"}
                            {item.sharedAt ? ` · ${item.sharedAt}` : ""}
                          </span>
                        </div>

                        {item.sessionId && rpc.openSession && (
                          <button
                            type="button"
                            className="rh-btn"
                            onClick={() => rpc.openSession?.(item.sessionId!)}
                          >
                            Open Session
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* In-root Overlays (never portaled to document.body) */}
      <SendOverlay
        open={activeOverlay === "send"}
        rpc={rpc}
        initialSessionIds={preselectedSessionIds}
        initialSpaceId={sendTargetSpaceId}
        onClose={handleCloseOverlay}
        onCompleted={() => setRefreshTick((tick) => tick + 1)}
      />

      <ReceiveOverlay
        open={activeOverlay === "receive"}
        rpc={rpc}
        initialCodeOrUrl={receiveSeedCode}
        initialServerId={selectedServerId}
        onClose={handleCloseOverlay}
        onImported={() => setRefreshTick((tick) => tick + 1)}
      />
    </div>
  );
}
