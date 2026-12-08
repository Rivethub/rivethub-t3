import * as NodeCrypto from "node:crypto";
import * as NodeFSP from "node:fs/promises";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";
import { pathToFileURL } from "node:url";
import * as Esbuild from "esbuild";

import { collectPluginTree } from "./fingerprint.mjs";
import { findForbiddenWebCode, rivethubWebOptions } from "./rivethub-web.mjs";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");

const ALLOWED_EFFECT_MODULES = [
  "effect",
  "effect/Context",
  "effect/Effect",
  "effect/Layer",
  "effect/Option",
  "effect/Schema",
  "effect/Scope",
  "effect/Stream",
  "@t3tools/plugin-sdk",
  "@t3tools/plugin-sdk/contracts",
];

export const ALLOWED_WEB_EXTERNALS = new Set([
  "react",
  "react/jsx-runtime",
  "react/jsx-dev-runtime",
  ...ALLOWED_EFFECT_MODULES,
]);

const NODE_BUILTINS = new Set(
  NodeModule.builtinModules.flatMap((name) => [name, `node:${name.replace(/^node:/, "")}`]),
);

export const ALLOWED_SERVER_EXTERNALS = new Set([
  ...ALLOWED_EFFECT_MODULES,
  ...NODE_BUILTINS,
]);

/** Collect all static ESM/require bare module specifiers referenced in emitted bundle text. */
export function extractBareImports(sourceText) {
  const specifiers = new Set();
  const importRegex =
    /(?:^|[\s;])(?:import|export)\s+(?:[^"'`]*?\s+from\s+)?(["'])([^"']+)\1|import\s*\(\s*(["'])([^"']+)\3\s*\)|require\s*\(\s*(["'])([^"']+)\5\s*\)/gm;
  // Dependencies show example imports in JSDoc blocks.
  const code = sourceText.replace(/^\s*\*.*$/gm, "");
  for (const match of code.matchAll(importRegex)) {
    const spec = match[2] ?? match[4] ?? match[6];
    if (spec && !spec.startsWith("./") && !spec.startsWith("../") && !spec.startsWith("t3:")) {
      specifiers.add(spec);
    }
  }
  return [...specifiers].sort();
}

export async function buildPlugin({ outDir = NodePath.join(REPO_ROOT, "dist", "plugin") } = {}) {
  const absOutDir = NodePath.resolve(outDir);
  const stageDir = `${absOutDir}.stage-${NodeCrypto.randomUUID()}`;
  await NodeFSP.rm(stageDir, { recursive: true, force: true });
  await NodeFSP.mkdir(stageDir, { recursive: true });

  try {
    const manifestRaw = await NodeFSP.readFile(
      NodePath.join(REPO_ROOT, "plugin.manifest.json"),
      "utf8",
    );
    const manifest = JSON.parse(manifestRaw);
    await NodeFSP.writeFile(
      NodePath.join(stageDir, "plugin.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
      "utf8",
    );

    const webBuild = await Esbuild.build({
      absWorkingDir: REPO_ROOT,
      entryPoints: [NodePath.join(REPO_ROOT, "src/adapters/t3/web.tsx")],
      outfile: NodePath.join(stageDir, "web.js"),
      bundle: true,
      metafile: true,
      format: "esm",
      platform: "browser",
      target: "es2022",
      jsx: "automatic",
      legalComments: "none",
      external: [...ALLOWED_WEB_EXTERNALS],
      ...rivethubWebOptions,
    });
    const forbidden = findForbiddenWebCode(await NodeFSP.readFile(NodePath.join(stageDir, "web.js"), "utf8"));
    if (forbidden.length > 0) throw new Error(`web.js must not contain ${forbidden.join(", ")}.`);

    const serverBuild = await Esbuild.build({
      absWorkingDir: REPO_ROOT,
      entryPoints: [NodePath.join(REPO_ROOT, "src/adapters/t3/server.ts")],
      outfile: NodePath.join(stageDir, "server.js"),
      bundle: true,
      metafile: true,
      format: "esm",
      platform: "node",
      target: "es2022",
      legalComments: "none",
      external: [...ALLOWED_SERVER_EXTERNALS],
    });

    const externalSpecifiers = (buildResult) => {
      const specs = new Set();
      for (const output of Object.values(buildResult.metafile.outputs)) {
        for (const imp of output.imports) {
          if (imp.external) specs.add(imp.path);
        }
      }
      return [...specs].sort();
    };

    const webImports = externalSpecifiers(webBuild);
    const badWeb = webImports.filter((spec) => !ALLOWED_WEB_EXTERNALS.has(spec));
    if (badWeb.length > 0) {
      throw new Error(`Disallowed external imports in web.js: ${badWeb.join(", ")}`);
    }

    const serverImports = externalSpecifiers(serverBuild);
    const badServer = serverImports.filter((spec) => !ALLOWED_SERVER_EXTERNALS.has(spec));
    if (badServer.length > 0) {
      throw new Error(`Disallowed external imports in server.js: ${badServer.join(", ")}`);
    }

    const tree = await collectPluginTree(stageDir);
    await NodeFSP.rm(absOutDir, { recursive: true, force: true });
    await NodeFSP.mkdir(NodePath.dirname(absOutDir), { recursive: true });
    await NodeFSP.rename(stageDir, absOutDir);

    const shaFile = NodePath.join(NodePath.dirname(absOutDir), "plugin.sha256");
    await NodeFSP.writeFile(shaFile, `${tree.sha256}  ${NodePath.basename(absOutDir)}\n`, "utf8");

    return {
      outDir: absOutDir,
      files: tree.files.length,
      totalBytes: tree.totalBytes,
      sha256: tree.sha256,
      webImports,
      serverImports,
    };
  } catch (error) {
    await NodeFSP.rm(stageDir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(NodePath.resolve(process.argv[1])).href) {
  const summary = await buildPlugin();
  console.log(JSON.stringify(summary, null, 2));
}
