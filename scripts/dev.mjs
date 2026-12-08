import * as NodeFS from "node:fs";
import * as NodeFSP from "node:fs/promises";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";

import { buildPlugin } from "./build.mjs";
import { collectPluginTree } from "./fingerprint.mjs";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");

function resolvePluginsDir() {
  const t3Home = process.env.T3_HOME || NodePath.join(NodeOS.homedir(), ".t3");
  return NodePath.join(t3Home, "userdata", "plugins");
}

async function deployOnce() {
  const built = await buildPlugin();
  const pluginsDir = resolvePluginsDir();
  const parentDir = NodePath.dirname(pluginsDir);
  const targetDir = NodePath.join(pluginsDir, "rivethub.t3");
  const stageDir = NodePath.join(parentDir, `.stage-rivethub.t3-${process.pid}`);

  await NodeFSP.mkdir(pluginsDir, { recursive: true });
  await NodeFSP.rm(stageDir, { recursive: true, force: true });
  await NodeFSP.mkdir(stageDir, { recursive: true });

  const tree = await collectPluginTree(built.outDir);
  try {
    for (const file of tree.files) {
      const dest = NodePath.join(stageDir, ...file.relativePath.split("/"));
      await NodeFSP.mkdir(NodePath.dirname(dest), { recursive: true });
      await NodeFSP.writeFile(dest, file.bytes, { flag: "wx" });
    }
    const backupDir = NodePath.join(parentDir, `.prev-rivethub.t3-${process.pid}`);
    await NodeFSP.rm(backupDir, { recursive: true, force: true });
    let hadTarget = false;
    try {
      const stat = await NodeFSP.lstat(targetDir);
      if (stat.isSymbolicLink()) {
        await NodeFSP.rm(targetDir, { force: true });
      } else {
        await NodeFSP.rename(targetDir, backupDir);
        hadTarget = true;
      }
    } catch (error) {
      if (error && error.code !== "ENOENT") throw error;
    }

    try {
      await NodeFSP.rename(stageDir, targetDir);
      if (hadTarget) {
        await NodeFSP.rm(backupDir, { recursive: true, force: true });
      }
    } catch (error) {
      if (hadTarget) {
        await NodeFSP.rename(backupDir, targetDir).catch(() => {});
      }
      throw error;
    }

    console.log(
      `[rivethub.t3] deployed (${tree.files.length} files, ${tree.totalBytes} bytes, sha256=${tree.sha256.slice(0, 12)}) -> ${targetDir}`,
    );
  } catch (error) {
    await NodeFSP.rm(stageDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

let inFlight = false;
let pending = false;

async function triggerDeploy() {
  if (inFlight) {
    pending = true;
    return;
  }
  inFlight = true;
  try {
    await deployOnce();
  } catch (error) {
    console.error("[rivethub.t3] build/deploy failed:", error instanceof Error ? error.message : error);
    if (process.argv.includes("--once")) {
      process.exitCode = 1;
    }
  } finally {
    inFlight = false;
    if (pending) {
      pending = false;
      void triggerDeploy();
    }
  }
}

await triggerDeploy();

if (!process.argv.includes("--once")) {
  console.log("[rivethub.t3] watching src/ and plugin.manifest.json for hot-reload...");
  let debounceTimer;
  const schedule = () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => void triggerDeploy(), 120);
  };
  const srcWatcher = NodeFS.watch(NodePath.join(REPO_ROOT, "src"), { recursive: true }, schedule);
  const manifestWatcher = NodeFS.watch(REPO_ROOT, {}, (_eventType, filename) => {
    if (filename === "plugin.manifest.json") schedule();
  });
  srcWatcher.on("error", (err) => console.error("[rivethub.t3] src watcher error:", err.message));
  manifestWatcher.on("error", (err) => console.error("[rivethub.t3] manifest watcher error:", err.message));
  const shutdown = () => {
    srcWatcher.close();
    manifestWatcher.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
