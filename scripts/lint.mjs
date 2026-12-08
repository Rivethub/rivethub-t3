import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";

import { findForbiddenWebCode } from "./rivethub-web.mjs";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");

async function walkFiles(dir) {
  const results = [];
  let entries;
  try {
    entries = await NodeFSP.readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === "ENOENT") return results;
    throw error;
  }
  for (const entry of entries) {
    const full = NodePath.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full)));
    } else if (entry.isFile() && /\.(ts|tsx|mts|cts|js|jsx|mjs|css)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const violations = [];
const srcFiles = await walkFiles(NodePath.join(REPO_ROOT, "src"));
const testFiles = await walkFiles(NodePath.join(REPO_ROOT, "test"));
const scriptFiles = await walkFiles(NodePath.join(REPO_ROOT, "scripts"));

for (const file of [...srcFiles, ...testFiles, ...scriptFiles]) {
  const rel = NodePath.relative(REPO_ROOT, file).split(NodePath.sep).join("/");
  const text = await NodeFSP.readFile(file, "utf8");

  if (rel.startsWith("src/") || rel.startsWith("test/")) {
    if (/NODE_TLS_REJECT_UNAUTHORIZED/.test(text)) {
      violations.push(`${rel}: forbidden NODE_TLS_REJECT_UNAUTHORIZED reference`);
    }
  }

  if (rel.startsWith("src/")) {
    if (/from\s+["']react-dom(?:\/[^"']*)?["']/.test(text)) {
      violations.push(`${rel}: forbidden react-dom import (not in T3 web host runtime)`);
    }
    if (/\bcreatePortal\b|<webview\b/.test(text)) {
      violations.push(`${rel}: forbidden portal or webview`);
    }
    if (/(?:localStorage|sessionStorage)[^\n]*(?:csrf|token|code)/i.test(text)) {
      violations.push(`${rel}: credentials and share codes must not enter browser storage`);
    }
    if (/document\.(?:documentElement|body)\.(?:dataset|classList|className|style|setAttribute)/.test(text)) {
      violations.push(`${rel}: the plugin must not read or change T3's document theme or classes`);
    }
    if (/from\s+["'][^"']*queryCache[^"']*["']/.test(text) && rel.startsWith("src/core/share/")) {
      violations.push(`${rel}: share state machines must not import query cache`);
    }
  }

  if (rel.startsWith("src/core/")) {
    if (/from\s+["']@t3tools\//.test(text)) {
      violations.push(`${rel}: core modules must remain T3-adapter-agnostic (no @t3tools/* imports)`);
    }
  }

  if (rel.startsWith("src/core/share/") || rel.startsWith("src/core/ui/share/")) {
    if (/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(text)) {
      violations.push(`${rel}: forbidden browser storage usage in sharing module`);
    }
    if (/from\s+["'][^"']*rpcClient[^"']*["']/.test(text) && rel.startsWith("src/core/share/")) {
      violations.push(`${rel}: src/core/share/ must stay uncached and not import rpcClient`);
    }
  }

  if (rel === "src/core/ui/styles.ts" || rel.endsWith(".css")) {
    const hexMatches = text.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
    for (const hex of hexMatches) {
      if (hex.toLowerCase() !== "#6cdbac") {
        violations.push(`${rel}: hardcoded color ${hex}; use T3 CSS tokens or --rh-accent (#6cdbac)`);
      }
    }
  }
}

// Vendored files are upstream's own style. Only what would break the T3 host is checked there.
const vendorFiles = await walkFiles(NodePath.join(REPO_ROOT, "vendor", "rivethub-app"));
if (vendorFiles.length === 0) violations.push("vendor/rivethub-app: missing, run pnpm sync:rivethub-app");
for (const file of vendorFiles) {
  if (/react-dom|createPortal|<webview\b/.test(await NodeFSP.readFile(file, "utf8"))) {
    violations.push(`${NodePath.relative(REPO_ROOT, file)}: needs a replacement in src/adapters/rivethub-web/replacements`);
  }
}

const builtWeb = await NodeFSP.readFile(NodePath.join(REPO_ROOT, "dist/plugin/web.js"), "utf8").catch(() => "");
for (const name of findForbiddenWebCode(builtWeb)) violations.push(`dist/plugin/web.js: contains ${name}`);

if (violations.length > 0) {
  console.error("Structural lint violations found:");
  for (const item of violations) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
}

console.log(`Structural lint passed (${srcFiles.length + testFiles.length + scriptFiles.length} files checked, ${vendorFiles.length} vendored).`);
