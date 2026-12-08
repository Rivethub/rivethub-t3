import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { detectPlatform, NodeLifecycle, type CommandRunner } from "../../src/core/rh/nodeLifecycle";
import { RhBridge } from "../../src/core/rh/bridge";

const folders: string[] = [];
const success = { stdout: "", stderr: "" };

async function fixture() {
  const home = await mkdtemp(join(tmpdir(), "rh-lifecycle-"));
  folders.push(home);
  const bin = join(home, ".local", "bin");
  await mkdir(bin, { recursive: true });
  const rh = join(bin, "rh");
  await writeFile(rh, "");
  await chmod(rh, 0o700);
  return { home, bin, rh };
}

afterEach(async () => {
  await Promise.all(folders.splice(0).map((folder) => rm(folder, { recursive: true, force: true })));
});

describe("RivetHub node lifecycle", () => {
  it("identifies Linux, macOS, Windows, and both WSL indicators", async () => {
    expect(await detectPlatform("linux", { WSL_DISTRO_NAME: "Ubuntu" }, async () => "")).toBe("wsl");
    expect(await detectPlatform("linux", {}, async () => "Linux 6.6.87.2-microsoft-standard-WSL2")).toBe("wsl");
    expect(await detectPlatform("linux", {}, async () => "Linux version 6.6")).toBe("linux");
    expect(await detectPlatform("darwin", {}, async () => "")).toBe("darwin");
    expect(await detectPlatform("win32", {}, async () => "")).toBe("win32");
  });

  it("rejects Windows start and install before running commands", async () => {
    const runner = vi.fn<CommandRunner>().mockResolvedValue(success);
    const verify = vi.fn();
    const lifecycle = new NodeLifecycle({ platform: "win32", runner });
    await expect(lifecycle.getNodeStatus()).resolves.toMatchObject({ supported: false, running: false, error: "RH_UNSUPPORTED_PLATFORM" });
    await expect(lifecycle.ensureNodeStarted()).rejects.toMatchObject({ code: "RH_UNSUPPORTED_PLATFORM" });
    await expect(lifecycle.installRhNode(verify)).rejects.toMatchObject({ code: "RH_UNSUPPORTED_PLATFORM" });
    expect(runner).not.toHaveBeenCalled();
    expect(verify).not.toHaveBeenCalled();
  });

  it("discovers the CLI and systemd status using explicit arguments", async () => {
    const { home, bin, rh } = await fixture();
    const systemctl = join(bin, "systemctl");
    await writeFile(systemctl, "", { mode: 0o700 });
    const runner = vi.fn<CommandRunner>(async (file) => ({
      stderr: "",
      stdout: file === systemctl ? "ActiveState=active\nUnitFileState=enabled\n" : JSON.stringify({
        running: true, cli_version: "0.8.3", version: "0.8.3", origin: "https://localhost:5174",
        tls: { cert: "/c", ca: "/a", sha256: "fp", not_after: "2026-12-09" },
      }),
    }));
    const env = { PATH: bin, WSL_DISTRO_NAME: "test", RH_BIN: rh };
    const lifecycle = new NodeLifecycle({ platform: "linux", home, env, runner });
    await expect(lifecycle.getNodeStatus()).resolves.toMatchObject({
      supported: true, platform: "wsl", running: true, version: "0.8.3", cliVersion: "0.8.3",
      systemd: { active: true, enabled: true, unitState: "enabled" }, tls: { cert: "/c", ca: "/a" },
    });
    expect(runner).toHaveBeenCalledWith(rh, ["status", "--json"], { timeout: 5000, env });
    expect(runner).toHaveBeenCalledWith(systemctl, [
      "--user", "show", "rivethub.service", "--property=ActiveState,UnitFileState",
    ], { timeout: 5000, env });
  });

  it("reports a missing CLI and a stopped node", async () => {
    const { home } = await fixture();
    const missing = new NodeLifecycle({ platform: "darwin", home: join(home, "missing"), env: {} });
    await expect(missing.getNodeStatus()).resolves.toMatchObject({ installed: false, running: false, error: "RH_NOT_INSTALLED" });
    const stopped = new NodeLifecycle({ platform: "darwin", home, env: {}, runner: async () => ({ ...success, stdout: '{"running":false}' }) });
    await expect(stopped.getNodeStatus()).resolves.toMatchObject({ installed: true, running: false, error: "RH_OFFLINE" });
  });

  it("shares concurrent starts, serializes different lifecycle instances, and reaps a dead PID", async () => {
    const { home, rh } = await fixture();
    const dir = join(home, ".rivethub");
    const lock = join(dir, ".t3-plugin-start.lock");
    await mkdir(dir);
    await writeFile(lock, "2147483647", { mode: 0o600 });
    let active = 0;
    let peak = 0;
    let release: (() => void) | undefined;
    const firstCommand = new Promise<void>((resolve) => { release = resolve; });
    const runner = vi.fn<CommandRunner>(async (file, args) => {
      expect(file).toBe(rh);
      if (args[0] === "status") return { ...success, stdout: '{"running":true}' };
      expect(args).toEqual(["local", "--ensure", "--wait", "30"]);
      expect(await readFile(lock, "utf8")).toBe(String(process.pid));
      peak = Math.max(++active, peak);
      await firstCommand;
      active -= 1;
      return { stdout: "Authorization: Bearer secret-canary", stderr: "X-RH-CSRF: csrf-canary" };
    });
    const options = { home, env: {}, platform: "darwin" as const, runner };
    const lifecycle = new NodeLifecycle(options);
    const first = lifecycle.ensureNodeStarted();
    expect(lifecycle.ensureNodeStarted()).toBe(first);
    await vi.waitFor(() => expect(active).toBe(1));
    const second = new NodeLifecycle(options).ensureNodeStarted();
    release?.();
    const [a, b] = await Promise.all([first, second]);
    expect(peak).toBe(1);
    expect(runner.mock.calls.filter(([, args]) => args[0] === "local")).toHaveLength(2);
    expect(a).toMatchObject({ ok: true, status: { running: true }, output: "Authorization: Bearer [REDACTED]\nX-RH-CSRF: [REDACTED]" });
    expect(b.ok).toBe(true);
    await expect(readFile(lock)).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("uses the official installer only after consuming step-up and returns redacted output", async () => {
    const { home } = await fixture();
    const runner = vi.fn<CommandRunner>(async (_file, args) => ({
      ...success,
      stdout: args[0] === "status" ? '{"running":true}' : "local-owner.token=some-owner-token\nCookie: some-session-cookie; second=sensitive\nrhb1:example#fixture-key",
    }));
    const lifecycle = new NodeLifecycle({ home, env: {}, platform: "darwin", runner });
    const bridge = new RhBridge();
    const owner = { principalId: "owner" };
    const challenge = bridge.prepareAction("node.install", "Install", {}, owner);
    const { confirmToken } = bridge.confirmAction(challenge.challengeId, true, owner);
    const verify = () => bridge.consumeStepUp(confirmToken, "node.install", {}, owner);
    try {
      await expect(lifecycle.installRhNode(() => bridge.consumeStepUp(undefined, "node.install", {}, owner)))
        .rejects.toMatchObject({ code: "RH_STEP_UP_REQUIRED" });
      expect(runner).not.toHaveBeenCalled();
      await expect(lifecycle.installRhNode(verify)).resolves.toMatchObject({ ok: true, output: "local-owner.token=[REDACTED]\nCookie: [REDACTED]\nrhb1:[REDACTED]" });
      expect(runner.mock.calls[0]).toEqual([
        "bash", ["-o", "pipefail", "-c", "curl --proto '=https' --proto-redir '=https' -fsSL https://get.rivethub.io/local.sh | bash"],
        { env: {}, timeout: 300_000 },
      ]);
      await expect(lifecycle.installRhNode(verify)).rejects.toMatchObject({ code: "RH_STEP_UP_REQUIRED" });
      expect(runner).toHaveBeenCalledTimes(2);
    } finally {
      bridge.dispose();
    }
  });
});
