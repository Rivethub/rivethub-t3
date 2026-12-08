import { useState, type ReactNode } from "react";

import { parseRhRpcError } from "../rpc/errors.ts";
import { resumeSession, type MemoryUiHost } from "./rpcClient.ts";
import type { MemoryActions } from "./sessionParts.tsx";

interface Notice {
  readonly tone: "info" | "error";
  readonly message: string;
  readonly threadId?: string;
}

/** Runs resume and insert, and renders their result. */
export function useMemoryActions(
  host: MemoryUiHost,
  share: (sessionId: string) => void,
  projectId?: string | null,
): { readonly actions: MemoryActions; readonly notice: ReactNode } {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  const run = async (action: () => Promise<Notice | null>) => {
    setBusy(true);
    setNotice(null);
    try {
      setNotice(await action());
    } catch (error) {
      setNotice({ tone: "error", message: parseRhRpcError(error).message });
    } finally {
      setBusy(false);
    }
  };

  const threadId = notice?.threadId;
  return {
    actions: {
      busy,
      share,
      open: (target) => {
        setNotice(null);
        host.openMemory(target);
      },
      resume: (session) =>
        void run(async () => {
          await resumeSession(host, session, projectId);
          return null;
        }),
      insert: (text) => void run(async () => ({ tone: "info", ...(await host.insertText(text)) })),
    },
    notice: notice ? (
      <div
        className={notice.tone === "error" ? "rh-error-banner" : "rh-banner"}
        role={notice.tone === "error" ? "alert" : "status"}
      >
        <span className="rh-grow">{notice.message}</span>
        {threadId ? (
          <button type="button" className="rh-btn" onClick={() => host.openThread(threadId)}>
            Open thread
          </button>
        ) : null}
        <button type="button" className="rh-btn rh-btn-ghost" onClick={() => setNotice(null)}>
          Dismiss
        </button>
      </div>
    ) : null,
  };
}
