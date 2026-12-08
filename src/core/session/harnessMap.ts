export type T3DriverKind =
  | "codex"
  | "claudeAgent"
  | "cursor"
  | "grok"
  | "opencode"
  | "antigravity"
  | "pi";

export type T3ImportSourceKind = "claudeAgent" | "codex" | "pi";

export interface HarnessMapping {
  readonly canonicalHarness: string;
  readonly t3Driver: T3DriverKind | null;
  readonly importSource: T3ImportSourceKind | null;
  readonly supportsNativeResume: boolean;
}

const HARNESS_TO_DRIVER: Readonly<Record<string, HarnessMapping>> = {
  "claude-code": {
    canonicalHarness: "claude-code",
    t3Driver: "claudeAgent",
    importSource: "claudeAgent",
    supportsNativeResume: true,
  },
  claude_code: {
    canonicalHarness: "claude-code",
    t3Driver: "claudeAgent",
    importSource: "claudeAgent",
    supportsNativeResume: true,
  },
  claudeagent: {
    canonicalHarness: "claude-code",
    t3Driver: "claudeAgent",
    importSource: "claudeAgent",
    supportsNativeResume: true,
  },
  claude: {
    canonicalHarness: "claude-code",
    t3Driver: "claudeAgent",
    importSource: "claudeAgent",
    supportsNativeResume: true,
  },
  codex: {
    canonicalHarness: "codex",
    t3Driver: "codex",
    importSource: "codex",
    supportsNativeResume: true,
  },
  pi: {
    canonicalHarness: "pi",
    t3Driver: "pi",
    importSource: "pi",
    supportsNativeResume: true,
  },
  cursor: {
    canonicalHarness: "cursor",
    t3Driver: "cursor",
    importSource: null,
    supportsNativeResume: false,
  },
  "grok-build": {
    canonicalHarness: "grok-build",
    t3Driver: "grok",
    importSource: null,
    supportsNativeResume: false,
  },
  grok: {
    canonicalHarness: "grok-build",
    t3Driver: "grok",
    importSource: null,
    supportsNativeResume: false,
  },
  opencode: {
    canonicalHarness: "opencode",
    t3Driver: "opencode",
    importSource: null,
    supportsNativeResume: false,
  },
  antigravity: {
    canonicalHarness: "antigravity",
    t3Driver: "antigravity",
    importSource: null,
    supportsNativeResume: false,
  },
};

export function mapHarnessToT3(harness: string): HarnessMapping {
  const key = harness.trim().toLowerCase();
  return (
    HARNESS_TO_DRIVER[key] ?? {
      canonicalHarness: key || "unknown",
      t3Driver: null,
      importSource: null,
      supportsNativeResume: false,
    }
  );
}

export interface ProjectCandidate {
  readonly id: string;
  readonly workspaceRoot: string;
}

export function normalizeWorkspacePath(inputPath: string): string {
  const forward = inputPath.replace(/\\/g, "/");
  if (forward === "/") return "/";
  return forward.replace(/\/+$/, "");
}

/** Longest-prefix segment-boundary match for mapping an `rh` session `cwd` to a T3 project. */
export function matchProjectByWorkspaceCwd<T extends ProjectCandidate>(
  cwd: string | null | undefined,
  projects: readonly T[],
): T | null {
  if (!cwd) return null;
  const target = normalizeWorkspacePath(cwd);
  if (!target) return null;

  let best: T | null = null;
  let bestLen = -1;

  for (const project of projects) {
    const root = normalizeWorkspacePath(project.workspaceRoot);
    if (!root) continue;
    const isExact = target === root;
    const isChild = root === "/" ? target.startsWith("/") : target.startsWith(`${root}/`);
    if ((isExact || isChild) && root.length > bestLen) {
      best = project;
      bestLen = root.length;
    }
  }
  return best;
}

export function buildHandoffPrompt(input: {
  readonly title?: string | null;
  readonly harness: string;
  readonly sessionId: string;
  readonly summary?: string | null;
  readonly recentMessages?: readonly { readonly role: string; readonly text: string }[];
}): string {
  const lines: string[] = [
    `Continue from RivetHub memory session "${input.title?.trim() || input.sessionId}" (${input.harness}, id: ${input.sessionId}).`,
  ];
  if (input.summary?.trim()) {
    lines.push("", "Session summary:", input.summary.trim());
  }
  const tail = (input.recentMessages ?? []).slice(-6).filter((m) => m.text.trim().length > 0);
  if (tail.length > 0) {
    lines.push("", "Recent transcript highlights:");
    for (const msg of tail) {
      const snippet = msg.text.trim().slice(0, 600);
      lines.push(`- **${msg.role}**: ${snippet}`);
    }
  }
  return lines.join("\n");
}
