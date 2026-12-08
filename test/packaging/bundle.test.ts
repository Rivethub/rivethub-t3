import { createHash } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import * as Esbuild from "esbuild";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SERVER_ENTRY = path.join(REPO_ROOT, "src/adapters/t3/server.ts");
const WEB_ENTRY = path.join(REPO_ROOT, "src/adapters/t3/web.tsx");

interface PackagingApi {
  readonly ALLOWED_SERVER_EXTERNALS: Set<string>;
  readonly ALLOWED_WEB_EXTERNALS: Set<string>;
  readonly buildPlugin: (options?: { outDir?: string }) => Promise<{
    readonly outDir: string;
    readonly files: number;
    readonly totalBytes: number;
    readonly sha256: string;
    readonly webImports: readonly string[];
    readonly serverImports: readonly string[];
  }>;
  readonly extractBareImports: (sourceText: string) => string[];
  readonly collectPluginTree: (rootDir: string) => Promise<{
    readonly files: readonly PluginFile[];
    readonly totalBytes: number;
    readonly sha256: string;
  }>;
  readonly fingerprintPluginFiles: (files: readonly PluginFile[]) => string;
  readonly MAX_PLUGIN_BYTES: number;
  readonly MAX_PLUGIN_FILES: number;
}

let ALLOWED_SERVER_EXTERNALS: Set<string>;
let ALLOWED_WEB_EXTERNALS: Set<string>;
let buildPlugin: PackagingApi["buildPlugin"];
let extractBareImports: PackagingApi["extractBareImports"];
let collectPluginTree: PackagingApi["collectPluginTree"];
let fingerprintPluginFiles: PackagingApi["fingerprintPluginFiles"];
let MAX_PLUGIN_BYTES: number;
let MAX_PLUGIN_FILES: number;

beforeAll(async () => {
  const cacheDir = path.join(REPO_ROOT, "node_modules/.cache/rh-packaging-scripts");
  await mkdir(cacheDir, { recursive: true });
  const entry = path.join(cacheDir, "entry.mjs");
  await writeFile(
    entry,
    [
      `export { fingerprintPluginFiles, collectPluginTree, MAX_PLUGIN_FILES, MAX_PLUGIN_BYTES } from ${JSON.stringify(path.join(REPO_ROOT, "scripts/fingerprint.mjs"))};`,
      `export { buildPlugin, ALLOWED_WEB_EXTERNALS, ALLOWED_SERVER_EXTERNALS, extractBareImports } from ${JSON.stringify(path.join(REPO_ROOT, "scripts/build.mjs"))};`,
      "",
    ].join("\n"),
  );
  const outfile = path.join(cacheDir, "api.js");
  await Esbuild.build({
    absWorkingDir: REPO_ROOT,
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    logLevel: "silent",
    external: ["esbuild", "postcss", "@tailwindcss/*"],
    loader: { ".mjs": "ts" },
  });
  // Bundling moves import.meta.dirname; keep the scripts rooted at this checkout.
  const bundled = await readFile(outfile, "utf8");
  await writeFile(
    outfile,
    bundled.replace(
      /(?:NodePath\d*|path)\.resolve\(import\.meta\.dirname,\s*["']\.\.["']\)/g,
      JSON.stringify(REPO_ROOT),
    ),
  );
  const loaded = (await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)) as PackagingApi;
  ALLOWED_SERVER_EXTERNALS = loaded.ALLOWED_SERVER_EXTERNALS;
  ALLOWED_WEB_EXTERNALS = loaded.ALLOWED_WEB_EXTERNALS;
  buildPlugin = loaded.buildPlugin;
  extractBareImports = loaded.extractBareImports;
  collectPluginTree = loaded.collectPluginTree;
  fingerprintPluginFiles = loaded.fingerprintPluginFiles;
  MAX_PLUGIN_BYTES = loaded.MAX_PLUGIN_BYTES;
  MAX_PLUGIN_FILES = loaded.MAX_PLUGIN_FILES;
}, 30_000);

interface PluginFile {
  readonly relativePath: string;
  readonly bytes: Uint8Array;
}

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

async function makeTempDir(prefix: string): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

/**
 * Independent `t3-plugin-tree-v1` digest.
 * Spec: sha256("t3-plugin-tree-v1\\0" + utf8ByteLength + "\\0" + name + size + "\\0" + bytes)
 * for each file sorted by raw UTF-16 code-unit order (the same `<` order PluginCatalog uses).
 */
function referenceTreeDigest(files: readonly PluginFile[]): string {
  const hash = createHash("sha256");
  hash.update("t3-plugin-tree-v1\0");
  const ordered = [...files].sort((left, right) =>
    left.relativePath < right.relativePath ? -1 : left.relativePath > right.relativePath ? 1 : 0,
  );
  const encoder = new TextEncoder();
  for (const file of ordered) {
    const nameBytes = encoder.encode(file.relativePath);
    const prefix = encoder.encode(`${nameBytes.byteLength}\0`);
    const size = encoder.encode(`${file.bytes.byteLength}\0`);
    hash.update(Buffer.concat([prefix, Buffer.from(nameBytes), size, Buffer.from(file.bytes)]));
  }
  return hash.digest("hex");
}

/** Same framing, but filename length is UTF-16 code units. Used only to prove the byte-length rule. */
function charLengthDigest(files: readonly PluginFile[]): string {
  const hash = createHash("sha256");
  hash.update("t3-plugin-tree-v1\0");
  const encoder = new TextEncoder();
  for (const file of [...files].sort((left, right) =>
    left.relativePath < right.relativePath ? -1 : left.relativePath > right.relativePath ? 1 : 0,
  )) {
    const nameBytes = encoder.encode(file.relativePath);
    hash.update(`${file.relativePath.length}\0`);
    hash.update(nameBytes);
    hash.update(`${file.bytes.byteLength}\0`);
    hash.update(file.bytes);
  }
  return hash.digest("hex");
}

async function walkRegularFiles(root: string): Promise<void> {
  const pending = [root];
  while (pending.length > 0) {
    const current = pending.pop();
    if (!current) continue;
    const info = await lstat(current);
    expect(info.isSymbolicLink(), current).toBe(false);
    if (!info.isDirectory()) continue;
    for (const name of await readdir(current)) pending.push(path.join(current, name));
  }
}

describe("t3-plugin-tree-v1 fingerprint", () => {
  const multibyteName = "メモリ.bin";
  const vector: PluginFile[] = [
    { relativePath: "z.txt", bytes: new TextEncoder().encode("zzz") },
    { relativePath: "nested/dir/file.txt", bytes: new TextEncoder().encode("héllo") },
    { relativePath: multibyteName, bytes: Uint8Array.from([0, 255, 10]) },
    { relativePath: "a.txt", bytes: new Uint8Array() },
  ];
  // Computed by an independent Python hashlib implementation of the same framing.
  const golden =
    "f5fdce8b6ffe9e29587d294dab0f09cf47b2aed336ed00f5176fe3960aecc0f9";

  it("matches the reference digest for unsorted paths, nested POSIX names, UTF-8 filenames, and binary bytes", () => {
    expect(new TextEncoder().encode(multibyteName).byteLength).not.toBe(multibyteName.length);
    const reversed = [...vector].reverse();
    const digested = fingerprintPluginFiles(reversed);
    expect(digested).toBe(referenceTreeDigest(vector));
    expect(digested).toBe(referenceTreeDigest(reversed));
    expect(digested).toBe(golden);
    expect(digested).not.toBe(charLengthDigest(vector));
    expect(fingerprintPluginFiles(vector)).toBe(fingerprintPluginFiles(reversed));
  });

  it("collects a real tree with POSIX separators and the same digest", async () => {
    const root = await makeTempDir("rh-fingerprint-");
    await mkdir(path.join(root, "nested", "dir"), { recursive: true });
    await writeFile(path.join(root, "z.txt"), "zzz");
    await writeFile(path.join(root, "nested", "dir", "file.txt"), "héllo");
    await writeFile(path.join(root, multibyteName), Buffer.from([0, 255, 10]));
    await writeFile(path.join(root, "a.txt"), Buffer.alloc(0));

    const tree = await collectPluginTree(root);
    const collected = tree.files.map((file) => ({
      relativePath: file.relativePath,
      bytes: file.bytes,
    }));
    expect(collected.map((file) => file.relativePath).sort()).toEqual(
      ["a.txt", "nested/dir/file.txt", multibyteName, "z.txt"].sort(),
    );
    expect(collected.every((file) => !file.relativePath.includes("\\"))).toBe(true);
    expect(tree.sha256).toBe(fingerprintPluginFiles(collected));
    expect(tree.sha256).toBe(referenceTreeDigest(collected));
    expect(tree.sha256).toBe(golden);
    expect(tree.totalBytes).toBe(vector.reduce((sum, file) => sum + file.bytes.byteLength, 0));
  });

  it("locks the catalog size ceilings", () => {
    expect(MAX_PLUGIN_FILES).toBe(2000);
    expect(MAX_PLUGIN_BYTES).toBe(16 * 1024 * 1024);
  });

  it("rejects symbolic links when collecting a plugin tree", async () => {
    const root = await makeTempDir("rh-symlink-");
    await writeFile(path.join(root, "real.txt"), "ok");
    await symlink(path.join(root, "real.txt"), path.join(root, "link.txt"));
    await expect(collectPluginTree(root)).rejects.toThrow(/symlink/i);
  });
});

describe("plugin.manifest.json", () => {
  it("declares the RivetHub T3 identity, entries, and permissions", async () => {
    const manifest = JSON.parse(
      await readFile(path.join(REPO_ROOT, "plugin.manifest.json"), "utf8"),
    ) as {
      id?: string;
      apiVersion?: number;
      sourceUrl?: string;
      iconUrl?: string;
      entries?: { web?: string; server?: string };
      permissions?: string[];
    };

    expect(manifest.id).toBe("rivethub.t3");
    expect(manifest.apiVersion).toBe(1);
    expect(manifest.entries?.web).toBe("web.js");
    expect(manifest.entries?.server).toBe("server.js");
    for (const permission of ["ui", "routing", "actions", "server:services"]) {
      expect(manifest.permissions).toContain(permission);
    }

    for (const candidate of [manifest.sourceUrl, manifest.iconUrl]) {
      if (candidate === undefined) continue;
      const url = new URL(candidate);
      expect(url.protocol === "https:" || url.protocol === "http:").toBe(true);
      expect(candidate.length).toBeLessThanOrEqual(2048);
    }
    expect(manifest.sourceUrl).toBeTruthy();
  });
});

describe("buildPlugin bundle", () => {
  it("emits a deterministic, symlink-free plugin tree within the catalog limits", async () => {
    expect(
      await fileExists(SERVER_ENTRY),
      `Track A still in flight: missing ${SERVER_ENTRY}. buildPlugin was not run.`,
    ).toBe(true);
    expect(
      await fileExists(WEB_ENTRY),
      `Track B still in flight: missing ${WEB_ENTRY}. buildPlugin was not run.`,
    ).toBe(true);

    const parent = await makeTempDir("rh-plugin-build-");
    const firstDir = path.join(parent, "first");
    const secondDir = path.join(parent, "second");

    const first = await buildPlugin({ outDir: firstDir });
    const second = await buildPlugin({ outDir: secondDir });
    const rebuilt = await buildPlugin({ outDir: firstDir });

    expect(first.sha256).toBe(second.sha256);
    expect(rebuilt.sha256).toBe(first.sha256);
    expect(first.files).toBeLessThanOrEqual(MAX_PLUGIN_FILES);
    expect(first.totalBytes).toBeLessThanOrEqual(MAX_PLUGIN_BYTES);

    for (const outDir of [firstDir, secondDir]) {
      for (const name of ["plugin.json", "web.js", "server.js"]) {
        const info = await lstat(path.join(outDir, name));
        expect(info.isSymbolicLink(), name).toBe(false);
        expect(info.isFile(), name).toBe(true);
      }
      await walkRegularFiles(outDir);
      const tree = await collectPluginTree(outDir);
      expect(tree.sha256).toBe(first.sha256);
      expect(tree.files.length).toBeLessThanOrEqual(2000);
      expect(tree.totalBytes).toBeLessThanOrEqual(16 * 1024 * 1024);
    }

    expect(first.webImports).not.toContain("react-dom");
    for (const spec of first.webImports) {
      expect(spec.startsWith("react-dom"), spec).toBe(false);
      expect(ALLOWED_WEB_EXTERNALS.has(spec), `web external ${spec}`).toBe(true);
    }
    for (const spec of first.serverImports) {
      expect(ALLOWED_SERVER_EXTERNALS.has(spec), `server external ${spec}`).toBe(true);
    }

    const webSource = await readFile(path.join(firstDir, "web.js"), "utf8");
    expect(webSource).not.toMatch(/react-dom|createPortal|ReactDOM|<webview|Dynamic require of/);
    expect(webSource).not.toMatch(/\bsessionStorage\b|rh-csrf|documentElement\.dataset/);
    expect(webSource).toContain(".rh-web-root");
    const serverSource = await readFile(path.join(firstDir, "server.js"), "utf8");
    for (const spec of extractBareImports(webSource)) {
      expect(spec.startsWith("react-dom"), spec).toBe(false);
      expect(ALLOWED_WEB_EXTERNALS.has(spec), `web import ${spec}`).toBe(true);
    }
    for (const spec of extractBareImports(serverSource)) {
      expect(ALLOWED_SERVER_EXTERNALS.has(spec), `server import ${spec}`).toBe(true);
    }

    const ALLOWED_EFFECT_EXPORTS = new Set([
      "Context",
      "Effect",
      "Layer",
      "Option",
      "Schema",
      "Scope",
      "Stream",
    ]);
    const importClausePattern = /import\s+(?:type\s+)?([\s\S]*?)\s+from\s+["']([^"']+)["']/g;
    for (const [bundleName, source] of [
      ["web.js", webSource],
      ["server.js", serverSource],
    ] as const) {
      for (const match of source.matchAll(importClausePattern)) {
        const clause = (match[1] ?? "").trim();
        const spec = match[2] ?? "";
        if (spec === "effect") {
          const braceStart = clause.indexOf("{");
          const braceEnd = clause.indexOf("}", braceStart);
          if (braceStart !== -1 && braceEnd !== -1) {
            const names = clause
              .slice(braceStart + 1, braceEnd)
              .split(",")
              .map((part) => part.trim().split(/\s+as\s+/)[0]?.trim() ?? "")
              .filter(Boolean);
            for (const name of names) {
              expect(ALLOWED_EFFECT_EXPORTS.has(name), `${bundleName} imports effect.${name}`).toBe(true);
            }
          }
        } else if (spec.startsWith("effect/")) {
          const subpath = spec.slice("effect/".length);
          expect(ALLOWED_EFFECT_EXPORTS.has(subpath), `${bundleName} imports ${spec}`).toBe(true);
        } else if (spec === "@t3tools/plugin-sdk") {
          const braceStart = clause.indexOf("{");
          const braceEnd = clause.indexOf("}", braceStart);
          if (braceStart !== -1 && braceEnd !== -1) {
            const names = clause
              .slice(braceStart + 1, braceEnd)
              .split(",")
              .map((part) => part.trim().split(/\s+as\s+/)[0]?.trim() ?? "")
              .filter(Boolean);
            for (const name of names) {
              expect(name, `${bundleName} imports @t3tools/plugin-sdk.${name}`).toBe("definePlugin");
            }
          }
        }
      }
    }

    const published = JSON.parse(await readFile(path.join(firstDir, "plugin.json"), "utf8")) as {
      id?: string;
    };
    expect(published.id).toBe("rivethub.t3");
  }, 120_000);
});

async function fileExists(filePath: string): Promise<boolean> {
  try {
    const info = await lstat(filePath);
    return info.isFile();
  } catch {
    return false;
  }
}
