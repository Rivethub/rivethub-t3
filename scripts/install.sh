#!/usr/bin/env bash
set -euo pipefail

REPO="${RIVETHUB_T3_REPO:-Rivethub/rivethub-t3}"
T3_HOME_DIR="${T3_HOME:-$HOME/.t3}"
PLUGINS_DIR="${T3_HOME_DIR}/userdata/plugins"
DEST_DIR="${PLUGINS_DIR}/rivethub.t3"
EXPLICIT_ARG="${1:-}"

if [[ "$EXPLICIT_ARG" == "-h" || "$EXPLICIT_ARG" == "--help" ]]; then
  cat <<'EOF'
Usage: install.sh [--local | <release-tag>]

Install the RivetHub Memory plugin (rivethub.t3) into T3 Code.

Options:
  --local        Install from this checkout's dist/plugin build (run 'pnpm build' first)
  <release-tag>  Download and verify a specific GitHub release tag (default: latest)
  -h, --help     Show this help message

Environment:
  T3_HOME           T3 Code home directory (default: $HOME/.t3)
  RIVETHUB_T3_REPO  GitHub repository slug (default: Rivethub/rivethub-t3)
EOF
  exit 0
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Error: node (>= 20) is required to verify plugin integrity." >&2
  exit 1
fi

TMP_DIR="$(mktemp -d)"
STAGE_FINAL="${T3_HOME_DIR}/userdata/.stage-rivethub.t3-$$"
BACKUP_DIR="${T3_HOME_DIR}/userdata/.prev-rivethub.t3-$$"
cleanup() {
  rm -rf "$TMP_DIR" "$STAGE_FINAL"
}
trap cleanup EXIT

mkdir -p "$PLUGINS_DIR"

SCRIPT_PATH="${BASH_SOURCE[0]:-}"
LOCAL_DIST=""
if [[ -n "$SCRIPT_PATH" && -f "$SCRIPT_PATH" ]]; then
  SCRIPT_DIR="$(cd -- "$(dirname -- "$SCRIPT_PATH")" && pwd)"
  LOCAL_DIST="$(cd -- "$SCRIPT_DIR/.." && pwd)/dist/plugin"
fi

USE_LOCAL=false
if [[ "$EXPLICIT_ARG" == "--local" ]]; then
  if [[ -z "$LOCAL_DIST" || ! -f "$LOCAL_DIST/plugin.json" ]]; then
    echo "Error: --local requested, but local dist/plugin/plugin.json was not found. Run 'pnpm build' first." >&2
    exit 1
  fi
  USE_LOCAL=true
elif [[ -z "$EXPLICIT_ARG" && -n "$LOCAL_DIST" && -f "$LOCAL_DIST/plugin.json" ]]; then
  USE_LOCAL=true
fi

EXPECTED_TREE_SHA=""
if [[ "$USE_LOCAL" == "true" ]]; then
  echo "Installing local build from $LOCAL_DIST..."
  mkdir -p "$TMP_DIR/stage"
  cp -R "$LOCAL_DIST"/. "$TMP_DIR/stage/"
else
  VERSION="${EXPLICIT_ARG:-latest}"
  if [[ "$VERSION" == "latest" ]]; then
    BASE_URL="https://github.com/${REPO}/releases/latest/download"
  else
    BASE_URL="https://github.com/${REPO}/releases/download/${VERSION}"
  fi
  echo "Downloading ${BASE_URL}/rivethub-t3-plugin.tar.gz..."
  curl -fsSL "${BASE_URL}/rivethub-t3-plugin.tar.gz" -o "$TMP_DIR/plugin.tar.gz"
  curl -fsSL "${BASE_URL}/rivethub-t3-plugin.tree.sha256" -o "$TMP_DIR/tree.sha256"
  EXPECTED_TREE_SHA="$(awk 'NR==1 { print $1 }' "$TMP_DIR/tree.sha256")"
  if [[ ! "$EXPECTED_TREE_SHA" =~ ^[a-f0-9]{64}$ ]]; then
    echo "Error: invalid release tree checksum format in rivethub-t3-plugin.tree.sha256" >&2
    exit 1
  fi
  mkdir -p "$TMP_DIR/stage"
  tar -xzf "$TMP_DIR/plugin.tar.gz" -C "$TMP_DIR/stage"
fi

if [[ ! -f "$TMP_DIR/stage/plugin.json" || ! -f "$TMP_DIR/stage/web.js" || ! -f "$TMP_DIR/stage/server.js" ]]; then
  echo "Error: plugin archive is missing plugin.json, web.js, or server.js" >&2
  exit 1
fi

FINGERPRINT="$(node --input-type=module -e '
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
const MAX_FILES = 2000;
const MAX_BYTES = 16 * 1024 * 1024;
const root = path.resolve(process.argv[1]);
const files = [];
let totalBytes = 0;
let examined = 0;
async function walk(dir) {
  for (const name of (await fs.readdir(dir)).sort()) {
    examined += 1;
    if (examined > MAX_FILES) throw new Error("Plugin tree exceeds 2000 entries.");
    const full = path.join(dir, name);
    const info = await fs.lstat(full);
    if (info.isSymbolicLink()) throw new Error("Symlink not allowed: " + full);
    if (info.isDirectory()) { await walk(full); continue; }
    if (!info.isFile()) throw new Error("Only regular files and directories allowed: " + full);
    if (totalBytes + info.size > MAX_BYTES) throw new Error("Plugin tree exceeds 16 MiB.");
    const bytes = await fs.readFile(full);
    if (bytes.byteLength !== info.size) throw new Error("File size changed during read: " + full);
    totalBytes += bytes.byteLength;
    files.push({ rel: path.relative(root, full).split(path.sep).join("/"), bytes });
  }
}
await walk(root);
files.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
const h = crypto.createHash("sha256").update("t3-plugin-tree-v1\0");
const enc = new TextEncoder();
for (const f of files) {
  const n = enc.encode(f.rel);
  h.update(`${n.byteLength}\0`).update(n).update(`${f.bytes.byteLength}\0`).update(f.bytes);
}
console.log(h.digest("hex"));
' "$TMP_DIR/stage")"

if [[ -n "$EXPECTED_TREE_SHA" && "$FINGERPRINT" != "$EXPECTED_TREE_SHA" ]]; then
  echo "Error: t3-plugin-tree-v1 fingerprint mismatch (expected $EXPECTED_TREE_SHA, got $FINGERPRINT)" >&2
  exit 1
fi

rm -rf "$STAGE_FINAL" "$BACKUP_DIR"
cp -R "$TMP_DIR/stage" "$STAGE_FINAL"

HAD_DEST=false
if [[ -L "$DEST_DIR" ]]; then
  rm -f "$DEST_DIR"
elif [[ -e "$DEST_DIR" ]]; then
  mv "$DEST_DIR" "$BACKUP_DIR"
  HAD_DEST=true
fi

if ! mv "$STAGE_FINAL" "$DEST_DIR"; then
  if [[ "$HAD_DEST" == "true" && -e "$BACKUP_DIR" ]]; then
    mv "$BACKUP_DIR" "$DEST_DIR" || true
  fi
  echo "Error: failed to move plugin into $DEST_DIR" >&2
  exit 1
fi
if [[ "$HAD_DEST" == "true" ]]; then
  rm -rf "$BACKUP_DIR"
fi

echo "Installed rivethub.t3 to ${DEST_DIR}"
echo "t3-plugin-tree-v1 sha256: ${FINGERPRINT}"
echo "Next: open T3 Code -> Settings -> Plugins -> enable 'RivetHub Memory' and approve web code."
