import type { NodeStatus } from "../rpc/contract.ts";
import type { RhRpcErrorPayload } from "../rpc/errors.ts";
import { useActionRunner, type RequestStepUp, type RhRpcClient } from "./rpcClient.ts";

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

interface NodeControlsProps {
  readonly rpc: RhRpcClient;
  readonly requestStepUp: RequestStepUp;
}

export function useNodeControls({ rpc, requestStepUp }: NodeControlsProps) {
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
