import { createClient, createShareClient, createUpkeepClient } from "@rivethub/client";
import type { RivetHubDesktop } from "@rivethub/contracts";
import { onlineManager } from "@tanstack/react-query";
import { createMemoryHistory } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import css from "virtual:rivethub-web.css";
import { App } from "../../../vendor/rivethub-app/apps/web/src/app.tsx";
import type { AppClient } from "../../../vendor/rivethub-app/apps/web/src/client/context.tsx";
import { browserPinMethods } from "../../../vendor/rivethub-app/apps/web/src/lib/pins.ts";
import { NodeHealthActions, nodeHealth, useNodeControls } from "../../core/ui/NodeHealth.tsx";
import { resumeSession, useRpcQuery, useStepUpConfirm, type MemoryUiHost } from "../../core/ui/rpcClient.ts";
import { followAppearance, type HostAppearance } from "./appearance.ts";
import { safeAppRoute } from "./routes.ts";
import { createRpcFetch } from "./rpcFetch.ts";
import { setDesktopBridge } from "./replacements/lib/desktop.ts";
import { setContainerWidth } from "./replacements/lib/media.ts";
import { setHostAppearance, useTheme } from "./replacements/theme.ts";

// The node is on this machine, so losing the internet must not pause its queries. The host sets this instead.
onlineManager.setEventListener(() => () => {});

type AppHost = Pick<MemoryUiHost, "rpc" | "openThread" | "openDraft">;

export interface RivetHubAppHostProps {
  readonly host: AppHost;
  readonly appearance: HostAppearance | undefined;
  /** The page to show. Changes when T3 navigates, including Back and Forward. */
  readonly route: string;
  /** Called for each navigation inside the app, so T3's history can follow it. */
  readonly onNavigate: (route: string) => void;
}

/** The server's limits (30 s, and 120 s for sharing) are shorter, so its answer always arrives first. */
export function createAppClient({ rpc }: AppHost): AppClient {
  const options = {
    baseUrl: "",
    fetch: createRpcFetch(
      (input) => rpc.call("rh.request", input),
      () => void rpc.query.load("node.status", {}, true),
    ),
  };
  return {
    ...createClient({ ...options, timeoutMs: 45_000 }),
    share: createShareClient({ ...options, timeoutMs: 150_000 }),
    upkeep: createUpkeepClient({ ...options, timeoutMs: 45_000 }),
    ...browserPinMethods(),
  };
}

export function createDesktopBridge(host: AppHost): RivetHubDesktop {
  return {
    // Upstream expects a login code here. The server signs in by itself, so any string means success.
    relogin: () => host.rpc.call("rh.relogin", {}).then(() => "", () => null),
    host: {
      name: "T3 Code",
      openSession: async (request) => {
        try {
          const how = await resumeSession(host, {
            id: request.sessionId,
            harness: request.harness,
            nativeSessionId: request.nativeSessionId,
            cwd: request.cwd,
            title: request.title,
          });
          return { opened: true, how };
        } catch (error) {
          return { opened: false, reason: error instanceof Error ? error.message.replace(/^\[RH_\w+\]\s*/, "") : "T3 could not open this session." };
        }
      },
    },
  };
}

export function RivetHubAppHost(props: RivetHubAppHostProps) {
  const { rpc } = props.host;
  const status = useRpcQuery(rpc, "node.status", {}, { pollMs: 30_000 });
  const health = nodeHealth(status.data, status.error);
  const { requestStepUp, dialog } = useStepUpConfirm(rpc);
  const controls = useNodeControls({ rpc, requestStepUp });
  const ready = health.kind === "ready" || health.kind === "error";
  const [started, setStarted] = useState(ready);
  if (ready && !started) setStarted(true);
  // Queries pause while the node is away, and stale ones load again when it returns.
  useEffect(() => onlineManager.setOnline(ready), [ready]);

  return (
    <div className="rh-host">
      <div className="rh-root rh-host-bar">
        <header className="rh-topbar">
          <h1>Memory</h1>
        </header>
      </div>
      {ready ? null : (
        <div className="rh-root">
          <div className="rh-main">
            <div className="rh-page rh-stack">
              {"message" in health ? (
                <div className="rh-banner rh-banner-warn" role="status">
                  <span className="rh-grow">{health.message}</span>
                  <NodeHealthActions health={health} controls={controls} />
                </div>
              ) : (
                <p className="rh-empty" role="status">Checking the RivetHub node...</p>
              )}
              {controls.error ? <p className="rh-error-banner" role="alert">{controls.error}</p> : null}
            </div>
          </div>
          {dialog}
        </div>
      )}
      {started ? <AppRoot {...props} hidden={!ready} /> : null}
    </div>
  );
}

/** Stays mounted while the node is away, so an open share draft or edit is still there afterwards. */
function AppRoot({ host, appearance, route, onNavigate, hidden }: RivetHubAppHostProps & { readonly hidden: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [client] = useState(() => {
    setDesktopBridge(createDesktopBridge(host));
    return createAppClient(host);
  });
  const [history] = useState(() => createMemoryHistory({ initialEntries: [route] }));
  const theme = useTheme();

  useLayoutEffect(() => {
    const element = root.current!;
    setContainerWidth(element.clientWidth);
    const observer = new ResizeObserver(() => setContainerWidth(element.clientWidth));
    observer.observe(element);
    const unfollow = followAppearance(appearance, element, setHostAppearance);
    return () => {
      observer.disconnect();
      unfollow();
    };
  }, [appearance]);

  /** Routes sent to T3 that it has not rendered yet. They must not navigate the app a second time. */
  const sent = useRef<string[]>([]);
  const applying = useRef(false);
  const navigated = useRef(onNavigate);
  navigated.current = onNavigate;
  useEffect(
    () =>
      history.subscribe(({ location, action }) => {
        if (applying.current || action.type === "REPLACE") return;
        const next = safeAppRoute(location.href);
        if (next === null || next === sent.current.at(-1)) return;
        sent.current.push(next);
        navigated.current(next);
      }),
    [history],
  );
  useEffect(() => {
    const echo = sent.current.indexOf(route);
    if (echo >= 0) {
      sent.current.splice(0, echo + 1);
      return;
    }
    sent.current = [];
    if (safeAppRoute(history.location.href) === route) return;
    applying.current = true;
    history.push(route, undefined, { ignoreBlocker: true });
    applying.current = false;
  }, [history, route]);

  /** The app's links are paths in its own router. Followed by the browser, they would leave T3. */
  const onLink = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button > 1) return;
    const anchor = (event.target as Element).closest("a[href]");
    const href = anchor?.getAttribute("href");
    if (!href) return;
    if (href.startsWith("#")) {
      event.preventDefault();
      root.current?.querySelector(`[id="${CSS.escape(href.slice(1))}"]`)?.scrollIntoView({ block: "start" });
    } else if (href.startsWith("/")) {
      event.preventDefault();
      history.push(href);
    } else if (anchor?.getAttribute("target") !== "_blank") {
      event.preventDefault();
      if (/^https?:/i.test(href)) window.open(href, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div ref={root} className="rh-web-root" data-theme={theme} hidden={hidden} onClick={onLink} onAuxClick={onLink}>
      <style>{css}</style>
      <App client={client} history={history} />
    </div>
  );
}
