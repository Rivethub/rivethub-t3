import { useState, type FormEvent } from "react";

import type { HarnessInfo, HarnessPreviewResponse, NodeStatus, ShareServerKind } from "../rpc/contract.ts";
import type { RhRpcErrorPayload } from "../rpc/errors.ts";
import {
  formatWhen,
  useActionRunner,
  useRpcQuery,
  useUncachedRpc,
  type RequestStepUp,
  type RhRpcClient,
} from "./rpcClient.ts";
import { QueryState } from "./SessionDetailPane.tsx";

export type NodeHealth =
  | { readonly kind: "loading" | "ready" }
  | {
      readonly kind: "unsupported" | "missing" | "stopped" | "tls" | "auth" | "error";
      readonly message: string;
    };

export function nodeHealth(
  status: NodeStatus | undefined,
  error: RhRpcErrorPayload | null,
): NodeHealth {
  if (!status && !error) return { kind: "loading" };
  // A failed poll outranks the older status it left on screen.
  const code = error?.code ?? status?.error ?? "";
  if (status?.supported === false || code === "RH_UNSUPPORTED_PLATFORM") {
    return {
      kind: "unsupported",
      message: "RivetHub does not run on Windows yet. Run T3 Code in WSL2 to use memory.",
    };
  }
  const detail = error?.message ?? status?.healthError ?? "";
  if (/TLS_PIN|\b(?:tls|certificate|x509)\b/i.test(`${code} ${detail}`)) {
    return {
      kind: "tls",
      message: "The RivetHub node's TLS certificate does not match its pinned fingerprint.",
    };
  }
  if (/AUTH_FAILED|\b401\b|unauthorized/i.test(`${code} ${detail}`)) {
    return { kind: "auth", message: "The RivetHub node refused this machine's owner token." };
  }
  if (code === "RH_NOT_INSTALLED" || status?.installed === false) {
    return { kind: "missing", message: "RivetHub is not installed on this machine." };
  }
  if (code === "RH_OFFLINE" || status?.running === false) {
    return { kind: "stopped", message: "The RivetHub node is not running." };
  }
  return detail ? { kind: "error", message: detail } : { kind: "ready" };
}

interface SettingsProps {
  readonly rpc: RhRpcClient;
  readonly requestStepUp: RequestStepUp;
}

export function useNodeControls({ rpc, requestStepUp }: SettingsProps) {
  const runner = useActionRunner();
  const act = (label: "start" | "recheck" | "install") =>
    void runner.run(label, async () => {
      let ok = true;
      let output: string | undefined;
      if (label === "recheck") {
        await rpc.call("node.recheck", {});
      } else if (label === "start") {
        ({ ok, output } = await rpc.call("node.start", {}));
      } else {
        const confirmToken = await requestStepUp({
          action: "node.install",
          title: "Install RivetHub?",
          summary: "Download and run the RivetHub installer on this machine.",
          params: {},
          details: ["Runs the script at https://get.rivethub.io/local.sh as your user."],
          confirmLabel: "Install",
        });
        if (!confirmToken) return;
        ({ ok, output } = await rpc.call("node.install", { confirmToken }));
      }
      rpc.invalidate("node.", "memory.", "harnesses.", "upkeep.");
      if (!ok) throw new Error(output || `RivetHub ${label} did not complete.`);
    });
  return { busy: runner.busy, error: runner.error, act };
}

export function NodeHealthActions({
  health,
  controls,
}: {
  readonly health: NodeHealth;
  readonly controls: ReturnType<typeof useNodeControls>;
}) {
  const { busy, act } = controls;
  return (
    <span className="rh-toolbar">
      {health.kind === "missing" ? (
        <button
          type="button"
          className="rh-btn rh-btn-primary"
          disabled={busy !== null}
          onClick={() => act("install")}
        >
          {busy === "install" ? "Installing..." : "Install"}
        </button>
      ) : null}
      {health.kind === "stopped" ? (
        <button
          type="button"
          className="rh-btn rh-btn-primary"
          disabled={busy !== null}
          onClick={() => act("start")}
        >
          {busy === "start" ? "Starting..." : "Start node"}
        </button>
      ) : null}
      <button
        type="button"
        className="rh-btn"
        disabled={busy !== null}
        onClick={() => act("recheck")}
      >
        {busy === "recheck" ? "Checking..." : "Recheck"}
      </button>
    </span>
  );
}

export function MemorySettingsSection(props: SettingsProps) {
  return (
    <div className="rh-main">
      <div className="rh-page rh-stack">
        <NodeSettings {...props} />
        <HarnessSettings {...props} />
        <ServerSettings {...props} />
        <ShareKeys rpc={props.rpc} />
      </div>
    </div>
  );
}

function ErrorLine({ message }: { readonly message: string | null }) {
  return message ? (
    <p className="rh-error-banner" role="alert">
      {message}
    </p>
  ) : null;
}

function NodeSettings(props: SettingsProps) {
  const { rpc } = props;
  const status = useRpcQuery(rpc, "node.status", {});
  const controls = useNodeControls(props);
  const health = nodeHealth(status.data, status.error);
  const node = status.data;
  const facts: readonly (readonly [string, string | null | undefined])[] = node
    ? [
        ["Platform", node.platform],
        ["Version", node.version ?? node.cliVersion],
        ["Address", node.origin],
        ["TLS fingerprint", node.tls?.sha256],
        ["Certificate expires", formatWhen(node.tls?.notAfter)],
        [
          "systemd",
          node.systemd
            ? `${node.systemd.active ? "active" : "inactive"}, ${node.systemd.unitState}`
            : null,
        ],
      ]
    : [];
  return (
    <section className="rh-panel rh-stack">
      <div className="rh-toolbar rh-spread">
        <span className="rh-toolbar">
          <h2>Node</h2>
          <span className={health.kind === "ready" ? "rh-badge-accent" : "rh-badge-warn"}>
            {health.kind === "ready" ? "Running" : health.kind === "loading" ? "Checking" : "Needs attention"}
          </span>
        </span>
        <NodeHealthActions health={health} controls={controls} />
      </div>
      {"message" in health ? <p>{health.message}</p> : null}
      <ErrorLine message={controls.error} />
      <dl className="rh-facts">
        {facts.map(([label, value]) =>
          value ? (
            <div key={label} style={{ display: "contents" }}>
              <dt>{label}</dt>
              <dd className="rh-mono">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      {health.kind === "ready" ? <Upkeep rpc={rpc} /> : null}
    </section>
  );
}

function Upkeep({ rpc }: { readonly rpc: RhRpcClient }) {
  const upkeep = useRpcQuery(rpc, "upkeep.status", {});
  const [message, setMessage] = useState<string | null>(null);
  const { busy, error, run } = useActionRunner();
  if (!upkeep.data) {
    return <QueryState error={upkeep.error} loading={upkeep.loading} onRetry={upkeep.refetch} />;
  }
  const { running, pendingJobs, lastRunAt, summary } = upkeep.data;
  const state = [
    running ? "Running" : "Idle",
    `${pendingJobs} pending jobs`,
    lastRunAt ? `last run ${formatWhen(lastRunAt)}` : "never run",
  ].join(", ");
  return (
    <div className="rh-stack-sm">
      <div className="rh-toolbar rh-spread">
        <span>
          <strong>Upkeep</strong> <span className="rh-muted">{state}</span>
        </span>
        <button
          type="button"
          className="rh-btn"
          disabled={busy !== null || running}
          onClick={() =>
            void run("upkeep", async () => {
              setMessage((await rpc.call("upkeep.run", {})).message);
              rpc.invalidate("upkeep.");
            })
          }
        >
          Run upkeep
        </button>
      </div>
      {message || summary ? <p className="rh-muted">{message ?? summary}</p> : null}
      <ErrorLine message={error} />
    </div>
  );
}

function HarnessSettings(props: SettingsProps) {
  const list = useRpcQuery(props.rpc, "harnesses.list", {});
  return (
    <section className="rh-panel rh-stack">
      <h2>Harnesses</h2>
      {list.data ? (
        <ul className="rh-stack">
          {list.data.harnesses.map((harness) => (
            <HarnessRow key={harness.id} harness={harness} {...props} />
          ))}
        </ul>
      ) : (
        <QueryState error={list.error} loading={list.loading} onRetry={list.refetch} />
      )}
      {list.data?.harnesses.length === 0 ? <p className="rh-empty">No harnesses found.</p> : null}
    </section>
  );
}

function HarnessRow({
  rpc,
  requestStepUp,
  harness,
}: SettingsProps & { readonly harness: HarnessInfo }) {
  const [preview, setPreview] = useState<HarnessPreviewResponse | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { busy, error, run } = useActionRunner();
  const changes = preview?.changes.filter((change) => change.action !== "unchanged") ?? [];

  const loadPreview = () =>
    void run("preview", async () => {
      setMessage(null);
      setPreview(await rpc.call("harnesses.preview", { harnessId: harness.id }));
    });
  const apply = () =>
    void run("apply", async () => {
      const params = { harnessId: harness.id };
      const confirmToken = await requestStepUp({
        action: "harnesses.apply",
        title: `Configure ${harness.name}?`,
        summary: `Write the RivetHub configuration for ${harness.name}.`,
        params,
        details: changes.map((change) => `${change.action}: ${change.path}`),
        confirmLabel: "Apply",
      });
      if (!confirmToken) return;
      const result = await rpc.call("harnesses.apply", { ...params, confirmToken });
      rpc.invalidate("harnesses.");
      if (!result.applied) throw new Error(result.message);
      setPreview(null);
      setMessage(result.message);
    });

  return (
    <li className="rh-stack-sm">
      <div className="rh-toolbar rh-spread">
        <span className="rh-toolbar">
          <strong>{harness.name}</strong>
          <span className={harness.configured ? "rh-badge-accent" : "rh-badge"}>
            {harness.configured ? "Configured" : harness.detected ? "Detected" : "Not found"}
          </span>
          {harness.version ? <span className="rh-muted">{harness.version}</span> : null}
        </span>
        {harness.detected ? (
          <button
            type="button"
            className="rh-btn"
            disabled={busy !== null}
            onClick={preview ? () => setPreview(null) : loadPreview}
          >
            {preview ? "Hide diff" : "Preview diff"}
          </button>
        ) : null}
      </div>
      {harness.configPath ? <p className="rh-mono rh-muted">{harness.configPath}</p> : null}
      {message || harness.statusMessage ? (
        <p className="rh-muted">{message ?? harness.statusMessage}</p>
      ) : null}
      {preview ? (
        <div className="rh-stack-sm">
          <p>{preview.summary}</p>
          {changes.map((change) => (
            <div key={change.path} className="rh-stack-sm">
              <p className="rh-mono">
                {change.action}: {change.path}
              </p>
              <pre className="rh-code-box">{change.diff}</pre>
            </div>
          ))}
          {changes.length > 0 ? (
            <div>
              <button
                type="button"
                className="rh-btn rh-btn-primary"
                disabled={busy !== null}
                onClick={apply}
              >
                Apply configuration
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <ErrorLine message={error} />
    </li>
  );
}

const SERVER_KINDS: Readonly<Record<ShareServerKind, string>> = {
  cloud: "RivetHub Cloud",
  enterprise: "Self-hosted cloud",
  team: "Team server",
};

function ServerSettings({ rpc, requestStepUp }: SettingsProps) {
  const servers = useUncachedRpc(rpc, "share.servers");
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<ShareServerKind>("team");
  const { busy, error, run } = useActionRunner();

  const add = (event: FormEvent) => {
    event.preventDefault();
    void run("add", async () => {
      const name = label.trim();
      await rpc.call("share.serverAdd", {
        url: url.trim(),
        kind,
        ...(name ? { label: name } : {}),
      });
      setUrl("");
      setLabel("");
      servers.refetch();
    });
  };
  const remove = (serverId: string, name: string) =>
    void run("remove", async () => {
      const confirmToken = await requestStepUp({
        action: "share.serverRemove",
        title: `Remove ${name}?`,
        summary: `Remove the share server ${name} from this machine.`,
        params: { serverId },
        confirmLabel: "Remove",
        danger: true,
      });
      if (!confirmToken) return;
      await rpc.call("share.serverRemove", { serverId, confirmToken });
      servers.refetch();
    });

  return (
    <section className="rh-panel rh-stack">
      <h2>Share servers</h2>
      {servers.data ? (
        <ul className="rh-stack-sm">
          {servers.data.servers.map((server) => (
            <li key={server.id} className="rh-toolbar rh-spread">
              <span className="rh-stack-sm">
                <span className="rh-toolbar">
                  <strong>{server.label}</strong>
                  <span className="rh-badge">{SERVER_KINDS[server.kind]}</span>
                  {server.isDefault ? <span className="rh-badge-accent">Default</span> : null}
                  {server.tlsPinned ? <span className="rh-badge">TLS pinned</span> : null}
                </span>
                <span className="rh-mono rh-muted">
                  {server.url}{" "}
                  {server.signedIn ? `signed in as ${server.username ?? "you"}` : "not signed in"}
                </span>
              </span>
              <button
                type="button"
                className="rh-btn rh-btn-danger"
                aria-label={`Remove ${server.label}`}
                disabled={busy !== null}
                onClick={() => remove(server.id, server.label)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <QueryState error={servers.error} loading={servers.loading} onRetry={servers.refetch} />
      )}
      <form className="rh-toolbar" onSubmit={add}>
        <input
          type="url"
          required
          className="rh-input rh-grow"
          style={{ width: "auto" }}
          aria-label="Server URL"
          placeholder="https://share.example.com"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
        />
        <input
          className="rh-input"
          style={{ width: "10rem" }}
          aria-label="Server label"
          placeholder="Label (optional)"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
        <select
          className="rh-select"
          aria-label="Server type"
          value={kind}
          onChange={(event) => setKind(event.target.value as ShareServerKind)}
        >
          {Object.entries(SERVER_KINDS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
        <button type="submit" className="rh-btn" disabled={busy !== null || !url.trim()}>
          Add server
        </button>
      </form>
      <ErrorLine message={error} />
    </section>
  );
}

function ShareKeys({ rpc }: { readonly rpc: RhRpcClient }) {
  const keys = useUncachedRpc(rpc, "share.keys");
  return (
    <section className="rh-panel rh-stack">
      <h2>Share keys</h2>
      {keys.data ? (
        <ul className="rh-stack-sm">
          {keys.data.keys.map((key) => (
            <li key={key.id} className="rh-stack-sm">
              <span className="rh-toolbar">
                <strong>{key.label ?? key.algorithm}</strong>
                <span className={key.active ? "rh-badge-accent" : "rh-badge"}>
                  {key.active ? "Active" : "Inactive"}
                </span>
                <span className="rh-muted">{formatWhen(key.createdAt)}</span>
              </span>
              <span className="rh-mono">{key.fingerprint}</span>
            </li>
          ))}
        </ul>
      ) : (
        <QueryState error={keys.error} loading={keys.loading} onRetry={keys.refetch} />
      )}
      {keys.data?.keys.length === 0 ? <p className="rh-empty">No share keys yet.</p> : null}
    </section>
  );
}
