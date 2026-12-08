import * as Effect from "effect/Effect";
import { describe, expect, it, vi } from "vitest";
import { buildHandoffPrompt, mapHarnessToT3, matchProjectByWorkspaceCwd, normalizeWorkspacePath } from "../../src/core/session/harnessMap";
import { resolveSession, type SessionResolverPort } from "../../src/core/session/resolver";

describe("harness mapping", () => {
  it.each([
    ["  CLAUDE_Code  ", "claude-code", "claudeAgent", "claudeAgent", true],
    ["claudeAgent", "claude-code", "claudeAgent", "claudeAgent", true],
    ["CODEX", "codex", "codex", "codex", true],
    ["pi", "pi", "pi", "pi", true],
    ["cursor", "cursor", "cursor", null, false],
    ["Grok", "grok-build", "grok", null, false],
    ["opencode", "opencode", "opencode", null, false],
    ["antigravity", "antigravity", "antigravity", null, false],
    ["Other", "other", null, null, false],
    [" ", "unknown", null, null, false],
  ])("maps %s to a canonical harness, driver, and importer", (harness, canonicalHarness, t3Driver, importSource, supportsNativeResume) => {
    expect(mapHarnessToT3(harness)).toEqual({ canonicalHarness, t3Driver, importSource, supportsNativeResume });
  });

  it("matches the longest project workspace at a segment boundary on Unix and Windows paths", () => {
    const general = { id: "general", workspaceRoot: "/repo" };
    const nested = { id: "nested", workspaceRoot: "/repo/packages/app/" };
    expect(matchProjectByWorkspaceCwd("/repo/packages/app/src", [general, nested])).toEqual(nested);
    expect(matchProjectByWorkspaceCwd("/repo/packages/apple/src", [general, nested])).toEqual(general);
    expect(matchProjectByWorkspaceCwd("/repo", [general])).toEqual(general);
    expect(matchProjectByWorkspaceCwd("/repo-2/packages/app", [general, nested])).toBeNull();
    expect(normalizeWorkspacePath("C:\\work\\app\\")).toBe("C:/work/app");
    expect(matchProjectByWorkspaceCwd("C:\\work\\app\\src", [{ id: "win", workspaceRoot: "C:/work/app" }])?.id).toBe("win");
  });

  it("builds a handoff using the summary and at most six bounded transcript excerpts", () => {
    const messages = Array.from({ length: 7 }, (_, index) => ({ role: "user", text: index === 6 ? "x".repeat(700) : `message ${index}` }));
    const prompt = buildHandoffPrompt({ title: "  Working title  ", harness: "codex", sessionId: "abc", summary: "A summary", recentMessages: messages });
    expect(prompt).toContain('"Working title" (codex, id: abc)');
    expect(prompt).toContain("Session summary:\nA summary");
    expect(prompt).toContain("message 1");
    expect(prompt).not.toContain("message 0");
    expect(prompt).toContain("x".repeat(600));
    expect(prompt).not.toContain("x".repeat(601));
    expect(buildHandoffPrompt({ harness: "pi", sessionId: "abc" })).toContain('"abc"');
  });
});

describe("session resolver", () => {
  const project = { id: "project", workspaceRoot: "/repo" };
  const input = { rhSessionId: "codex:native", harness: "CODEX", nativeSessionId: "native", cwd: "/repo/src" };
  const port = (): SessionResolverPort => ({
    findLiveThread: () => Effect.succeed(undefined),
    projects: () => Effect.succeed([project]),
    importThread: () => Effect.succeed(undefined),
    detail: async () => { throw new Error("unavailable"); },
    transcript: async () => { throw new Error("unavailable"); },
  });

  it("opens an existing thread before attempting import", async () => {
    const findLiveThread = vi.fn(() => Effect.succeed("thread"));
    const importThread = vi.fn(() => Effect.succeed(undefined));
    await expect(Effect.runPromise(resolveSession(input, { ...port(), findLiveThread, importThread }))).resolves.toMatchObject({
      mode: "open-thread", threadId: "thread", projectId: "project", cwd: "/repo/src", handoffPrompt: null,
    });
    expect(findLiveThread).toHaveBeenCalledWith({ driver: "codex", nativeSessionId: "native" });
    expect(importThread).not.toHaveBeenCalled();
  });

  it("imports a native session into the matched workspace", async () => {
    const importThread = vi.fn(() => Effect.succeed("imported"));
    await expect(Effect.runPromise(resolveSession(input, { ...port(), importThread }))).resolves.toMatchObject({
      mode: "imported-thread", threadId: "imported", projectId: "project",
    });
    expect(importThread).toHaveBeenCalledWith({ project, source: "codex", nativeSessionId: "native" });
  });

  it("opens a draft with the transcript tail for an unsupported import source", async () => {
    const transcript = vi.fn<SessionResolverPort["transcript"]>(async ({ sessionId, offset }) => ({
      sessionId, total: 100, hasMore: offset === undefined,
      messages: [{ id: "message", role: "user", text: offset ? "tail context" : "first context", createdAt: null }],
    }));
    const result = await Effect.runPromise(resolveSession({ ...input, harness: "cursor" }, { ...port(), transcript }));
    expect(result).toMatchObject({ mode: "open-draft", projectId: "project", threadId: null });
    expect(result.handoffPrompt).toContain("tail context");
    expect(result.handoffPrompt).not.toContain("first context");
    expect(transcript).toHaveBeenLastCalledWith({ sessionId: input.rhSessionId, limit: 6, offset: 94 });
  });
});
