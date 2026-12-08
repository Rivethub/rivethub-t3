import { execFileSync } from "node:child_process";
import * as NodeFSP from "node:fs/promises";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");
const SOURCE_T3 = process.env.T3CODE_DIR || "/home/phil/work/t3code";

async function exists(target) {
  try {
    await NodeFSP.access(target);
    return true;
  } catch {
    return false;
  }
}

if (!(await exists(SOURCE_T3))) {
  throw new Error(`t3code source checkout not found at ${SOURCE_T3}. Set T3CODE_DIR=/path/to/t3code.`);
}

const tmpDir = await NodeFSP.mkdtemp(NodePath.join(NodeOS.tmpdir(), "rivethub-t3-sdk-sync-"));
const outDir = NodePath.join(tmpDir, "out");
const tsconfigPath = NodePath.join(REPO_ROOT, ".tmp-sync-sdk.tsconfig.json");

try {
  const syncTsconfig = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      lib: ["ESNext", "DOM", "DOM.Iterable"],
      types: ["node", "react"],
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      allowImportingTsExtensions: true,
      declaration: true,
      emitDeclarationOnly: true,
      noEmit: false,
      rootDir: NodePath.join(SOURCE_T3, "packages"),
      outDir,
      baseUrl: SOURCE_T3,
      paths: {
        "@t3tools/contracts": ["packages/contracts/src/index.ts"],
        "@t3tools/contracts/*": ["packages/contracts/src/*"],
        "@t3tools/shared/*": ["packages/shared/src/*"],
        "@t3tools/provider-core": ["packages/provider-core/src/index.ts"],
        "@t3tools/provider-core/*": ["packages/provider-core/src/*"],
        "@t3tools/plugin-sdk": ["packages/plugin-sdk/src/index.ts"],
        "@t3tools/plugin-sdk/*": ["packages/plugin-sdk/src/*"],
      },
    },
    include: [
      NodePath.join(SOURCE_T3, "packages/plugin-sdk/src/**/*.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/plugins.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/baseSchemas.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/orchestration-v2.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/providerInstance.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/providerKind.ts"),
      NodePath.join(SOURCE_T3, "packages/contracts/src/agentSessions.ts"),
      NodePath.join(SOURCE_T3, "packages/shared/src/pluginKernel.ts"),
      NodePath.join(SOURCE_T3, "packages/shared/src/pluginRuntime.ts"),
      NodePath.join(SOURCE_T3, "packages/shared/src/schemaJson.ts"),
      NodePath.join(SOURCE_T3, "packages/shared/src/Net.ts"),
    ],
  };

  await NodeFSP.writeFile(tsconfigPath, `${JSON.stringify(syncTsconfig, null, 2)}\n`, "utf8");
  const tscBin = NodePath.join(REPO_ROOT, "node_modules", ".bin", "tsc");
  try {
    execFileSync(tscBin, ["-p", tsconfigPath, "--noEmitOnError", "false"], {
      cwd: REPO_ROOT,
      stdio: "pipe",
    });
  } catch (error) {
    // Allow non-blocking emit warnings when emitDeclarationOnly still outputs full .d.ts files.
    const stderr = error?.stderr?.toString?.() ?? "";
    const stdout = error?.stdout?.toString?.() ?? "";
    if (!(await exists(NodePath.join(outDir, "plugin-sdk", "src")))) {
      throw new Error(`Failed to emit @t3tools/plugin-sdk types:\n${stdout}\n${stderr}`);
    }
  }

  const vendorRoot = NodePath.join(REPO_ROOT, "vendor", "t3-plugin-sdk");
  await NodeFSP.rm(vendorRoot, { recursive: true, force: true });

  for (const pkg of ["plugin-sdk", "contracts", "shared", "provider-core"]) {
    const srcPkgOut = NodePath.join(outDir, pkg, "src");
    if (!(await exists(srcPkgOut))) continue;
    await NodeFSP.cp(srcPkgOut, NodePath.join(vendorRoot, pkg), { recursive: true });
  }

  const gitHead = execFileSync("git", ["-C", SOURCE_T3, "rev-parse", "HEAD"], {
    encoding: "utf8",
  }).trim();
  const gitBranch = execFileSync("git", ["-C", SOURCE_T3, "rev-parse", "--abbrev-ref", "HEAD"], {
    encoding: "utf8",
  }).trim();

  await NodeFSP.writeFile(
    NodePath.join(vendorRoot, "SOURCE.json"),
    `${JSON.stringify({ branch: gitBranch, commit: gitHead, syncedAt: new Date().toISOString() }, null, 2)}\n`,
    "utf8",
  );

  console.log(`Synced @t3tools/plugin-sdk types from ${SOURCE_T3} (${gitBranch}@${gitHead.slice(0, 10)})`);
} finally {
  await NodeFSP.rm(tsconfigPath, { force: true }).catch(() => {});
  await NodeFSP.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
}
