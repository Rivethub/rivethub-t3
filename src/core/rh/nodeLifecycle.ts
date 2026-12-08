import { execFile } from "node:child_process";
import { constants } from "node:fs";
import { access, lstat, mkdir, open, readFile, stat, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { delimiter, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";
import type { NodeActionResult, NodeStatus, NodeSystemdInfo } from "../rpc/contract";
import { redactSensitiveText, RhRpcError } from "../rpc/errors";

const execFileAsync = promisify(execFile);
const DEFAULT_CA = "/rivet-shared/rivet-ca/intermediate/chain.pem";
const INSTALL_URL = "https://get.rivethub.io/local.sh";

export type JsonRecord = Record<string, unknown>;

export function record(value: unknown): JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value))
    : {};
}

export function string(...values: unknown[]): string | null {
  return values.find((value): value is string => typeof value === "string" && value.length > 0) ?? null;
}

async function readObject(path: string): Promise<JsonRecord> {
  try {
    return record(JSON.parse(await readFile(path, "utf8")));
  } catch {
    return {};
  }
}

async function accessible(path: string, mode = constants.R_OK): Promise<boolean> {
  return access(path, mode).then(() => true, () => false);
}

export async function detectPlatform(
  platform = process.platform,
  env = process.env,
  readProcVersion = () => readFile("/proc/version", "utf8"),
): Promise<NodeStatus["platform"]> {
  if (platform === "linux") {
    if (env.WSL_DISTRO_NAME || /microsoft|wsl/i.test(await readProcVersion().catch(() => ""))) {
      return "wsl";
    }
    return "linux";
  }
  return platform === "darwin" ? "darwin" : "win32";
}

export type CommandRunner = (
  file: string,
  args: readonly string[],
  options: { timeout: number; env: NodeJS.ProcessEnv },
) => Promise<{ stdout: string; stderr: string }>;

const runCommand: CommandRunner = (file, args, options) =>
  execFileAsync(file, [...args], { ...options, maxBuffer: 1024 * 1024, encoding: "utf8" });

interface LifecycleOptions {
  readonly home?: string;
  readonly env?: NodeJS.ProcessEnv;
  readonly platform?: NodeJS.Platform;
  readonly readProcVersion?: () => Promise<string>;
  readonly runner?: CommandRunner;
}

function hasCode(error: unknown, code: string): boolean {
  return error instanceof Error && "code" in error && error.code === code;
}

function redactDiagnostics(value: string): string {
  return redactSensitiveText(value
    .replace(/(\b(?:Set-)?Cookie:\s*)[^\r\n]+/gi, "$1[REDACTED]")
    .replace(/\brhb1:[^\s#]+#[\w-]+/g, "rhb1:[REDACTED]"));
}

function processExists(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return !hasCode(error, "ESRCH");
  }
}

export class NodeLifecycle {
  readonly nodeDir: string;
  readonly tokenPath: string;
  readonly #env: NodeJS.ProcessEnv;
  readonly #platform: Promise<NodeStatus["platform"]>;
  readonly #run: CommandRunner;
  readonly #home: string;
  #starting?: Promise<NodeActionResult>;

  constructor(options: LifecycleOptions = {}) {
    this.#env = options.env ?? process.env;
    this.#platform = detectPlatform(options.platform, this.#env, options.readProcVersion);
    this.#run = options.runner ?? runCommand;
    this.#home = options.home ?? homedir();
    this.nodeDir = join(this.#home, ".rivethub");
    this.tokenPath = join(this.nodeDir, "local-owner.token");
  }

  async hasSigningKey(): Promise<boolean> {
    const stateDir = this.#env.XDG_STATE_HOME || join(this.#home, ".local", "state");
    const info = await lstat(join(stateDir, "rivethub", "node-signing.key")).catch(() => null);
    return info?.isFile() === true;
  }

  async #findCommand(name: string, additionalPaths: readonly string[] = []): Promise<string | null> {
    const candidates = [
      ...additionalPaths.slice(0, 1),
      ...(this.#env.PATH ?? "").split(delimiter).filter(Boolean).map((dir) => join(dir, name)),
      ...additionalPaths.slice(1),
    ];
    for (const candidate of candidates) {
      if (candidate && await accessible(candidate, constants.X_OK)) {
        const info = await stat(candidate).catch(() => null);
        if (info?.isFile()) return resolve(candidate);
      }
    }
    return null;
  }

  #findRh(): Promise<string | null> {
    return this.#findCommand("rh", [
      this.#env.RH_BIN ?? "",
      join(this.#home, ".local", "bin", "rh"),
      join(this.nodeDir, "bin", "rh"),
    ]);
  }

  async #systemd(platform: NodeStatus["platform"]): Promise<NodeSystemdInfo | null> {
    if (platform !== "linux" && platform !== "wsl") return null;
    const systemctl = await this.#findCommand("systemctl");
    if (!systemctl) return null;
    const result = await this.#run(systemctl, [
      "--user", "show", "rivethub.service", "--property=ActiveState,UnitFileState",
    ], { timeout: 5_000, env: this.#env }).catch(() => null);
    if (!result) return null;
    const active = /^ActiveState=active$/m.test(result.stdout);
    const unitState = /^UnitFileState=(.*)$/m.exec(result.stdout)?.[1] || "unknown";
    return { active, enabled: unitState === "enabled" || unitState === "enabled-runtime", unitState };
  }

  async getNodeStatus(): Promise<NodeStatus> {
    const platform = await this.#platform;
    const empty: NodeStatus = {
      installed: false, running: false, version: null, cliVersion: null, origin: null,
      healthError: null, systemd: null, platform, supported: platform !== "win32", tls: null, error: null,
    };
    if (!empty.supported) return { ...empty, error: "RH_UNSUPPORTED_PLATFORM" };

    const [rh, systemd, runtime] = await Promise.all([
      this.#findRh(), this.#systemd(platform), readObject(join(this.nodeDir, "runtime.json")),
    ]);
    if (!rh) return { ...empty, systemd, error: "RH_NOT_INSTALLED" };

    let raw: JsonRecord;
    try {
      const result = await this.#run(rh, ["status", "--json"], { timeout: 5_000, env: this.#env });
      raw = record(JSON.parse(result.stdout));
    } catch {
      raw = {};
    }

    const tls = record(raw.tls);
    const runtimeTls = record(runtime.tls);
    const certPath = join(this.nodeDir, "tls", "holder.cert.pem");
    const cert = string(tls.cert, runtimeTls.cert) ?? (await accessible(certPath) ? certPath : null);
    const ca = string(tls.ca, runtimeTls.ca) ?? (await accessible(DEFAULT_CA) ? DEFAULT_CA : null);
    const origin = string(raw.origin, runtime.origin);
    const running = raw.running === true;
    const healthError = string(raw.health_error, raw.healthError);
    return {
      ...empty, installed: true, running, origin, systemd,
      healthError: healthError ? redactDiagnostics(healthError).replace(/[\r\n]+/g, " ") : null,
      version: string(raw.version), cliVersion: string(raw.cli_version, raw.cliVersion),
      tls: cert || ca ? {
        cert, ca, sha256: string(tls.sha256, runtimeTls.sha256),
        notAfter: string(tls.not_after, tls.notAfter, runtimeTls.not_after),
      } : null,
      error: running ? null : "RH_OFFLINE",
    };
  }

  async #requireSupported(): Promise<void> {
    if (await this.#platform === "win32") {
      throw new RhRpcError({ code: "RH_UNSUPPORTED_PLATFORM", message: "RivetHub local nodes require Linux, WSL, or macOS." });
    }
  }

  ensureNodeStarted(): Promise<NodeActionResult> {
    if (!this.#starting) {
      this.#starting = this.#start().finally(() => { this.#starting = undefined; });
    }
    return this.#starting;
  }

  async #start(): Promise<NodeActionResult> {
    await this.#requireSupported();
    const rh = await this.#findRh();
    if (!rh) {
      throw new RhRpcError({ code: "RH_NOT_INSTALLED", message: "Install the RivetHub CLI before starting a node." });
    }
    await mkdir(this.nodeDir, { recursive: true, mode: 0o700 });
    const lock = join(this.nodeDir, ".t3-plugin-start.lock");
    const handle = await this.#acquireStartLock(lock);
    try {
      const result = await this.#execute(rh, ["local", "--ensure", "--wait", "30"], 40_000, "The RivetHub node could not be started.");
      const status = await this.getNodeStatus();
      return { ok: status.running, status, output: result };
    } finally {
      await handle.close().finally(() => unlink(lock));
    }
  }

  async #acquireStartLock(path: string) {
    const deadline = Date.now() + 45_000;
    while (Date.now() < deadline) {
      try {
        const handle = await open(path, "wx", 0o600);
        try {
          await handle.writeFile(String(process.pid));
          return handle;
        } catch (error) {
          await handle.close().finally(() => unlink(path));
          throw error;
        }
      } catch (error) {
        if (!hasCode(error, "EEXIST")) throw error;
        await this.#removeStaleLock(path);
        await delay(100);
      }
    }
    throw new RhRpcError({ code: "RH_OFFLINE", message: "Another RivetHub node start is still in progress.", recoverable: true });
  }

  async #removeStaleLock(path: string): Promise<void> {
    const info = await lstat(path).catch(() => null);
    if (!info?.isFile()) return;
    const text = await readFile(path, "utf8").catch(() => "");
    const pid = Number(text.trim());
    const validPid = Number.isSafeInteger(pid) && pid > 0 && pid <= 2 ** 31 - 1;
    if (validPid ? processExists(pid) : Date.now() - info.mtimeMs < 5_000) return;

    // Allow only one stale-lock reaper to compare and remove this inode.
    const reapPath = `${path}.reap`;
    const reaper = await open(reapPath, "wx", 0o600).catch((error: unknown) => {
      if (hasCode(error, "EEXIST")) return null;
      throw error;
    });
    if (!reaper) return;
    try {
      const current = await lstat(path).catch(() => null);
      if (current && current.dev === info.dev && current.ino === info.ino && current.mtimeMs === info.mtimeMs) {
        await unlink(path).catch((error: unknown) => { if (!hasCode(error, "ENOENT")) throw error; });
      }
    } finally {
      await reaper.close().finally(() => unlink(reapPath));
    }
  }

  async #execute(file: string, args: readonly string[], timeout: number, message: string): Promise<string> {
    try {
      const { stdout, stderr } = await this.#run(file, args, { timeout, env: this.#env });
      return redactDiagnostics([stdout, stderr].filter(Boolean).join("\n")).trim();
    } catch (error) {
      const result = record(error);
      const detail = redactDiagnostics([result.stdout, result.stderr].filter((part) => typeof part === "string").join("\n")).trim();
      throw new RhRpcError({ code: "RH_UPSTREAM_ERROR", message, detail: detail || undefined });
    }
  }

  async installRhNode(verifyStepUp: () => void): Promise<NodeActionResult> {
    await this.#requireSupported();
    verifyStepUp();
    const output = await this.#execute("bash", [
      "-o", "pipefail", "-c", `curl --proto '=https' --proto-redir '=https' -fsSL ${INSTALL_URL} | bash`,
    ], 300_000, "The RivetHub installer failed.");
    const status = await this.getNodeStatus();
    return { ok: status.installed, status, output };
  }
}
