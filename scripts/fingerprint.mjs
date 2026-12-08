import * as NodeCrypto from "node:crypto";
import * as NodeFS from "node:fs";
import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";
import { pathToFileURL } from "node:url";

export const MAX_PLUGIN_FILES = 2_000;
export const MAX_PLUGIN_BYTES = 16 * 1024 * 1024;

/** Exact implementation of T3's `t3-plugin-tree-v1` fingerprint algorithm. */
export function fingerprintPluginFiles(files) {
  const hash = NodeCrypto.createHash("sha256").update("t3-plugin-tree-v1\0");
  const sorted = [...files].sort((left, right) =>
    left.relativePath < right.relativePath ? -1 : left.relativePath > right.relativePath ? 1 : 0,
  );
  const encoder = new TextEncoder();
  for (const file of sorted) {
    const filename = encoder.encode(file.relativePath);
    hash
      .update(`${filename.byteLength}\0`)
      .update(filename)
      .update(`${file.bytes.byteLength}\0`)
      .update(file.bytes);
  }
  return hash.digest("hex");
}

export async function collectPluginTree(rootDir) {
  const root = NodePath.resolve(rootDir);
  const rootStat = await NodeFSP.lstat(root);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    throw new Error(`Plugin directory '${root}' must be a regular non-symlink directory.`);
  }

  const files = [];
  let totalBytes = 0;
  let examinedCount = 0;

  async function walk(dir) {
    const entries = (await NodeFSP.readdir(dir)).sort();
    for (const name of entries) {
      examinedCount += 1;
      if (examinedCount > MAX_PLUGIN_FILES) {
        throw new Error(`Plugin tree exceeds ${MAX_PLUGIN_FILES} entries.`);
      }
      const fullPath = NodePath.join(dir, name);
      const info = await NodeFSP.lstat(fullPath);
      if (info.isSymbolicLink()) {
        throw new Error(`Plugin tree cannot contain symlinks: ${fullPath}`);
      }
      if (info.isDirectory()) {
        await walk(fullPath);
        continue;
      }
      if (!info.isFile()) {
        throw new Error(`Plugin tree may contain only regular files and directories: ${fullPath}`);
      }
      const handle = await NodeFSP.open(
        fullPath,
        NodeFS.constants.O_RDONLY | NodeFS.constants.O_NOFOLLOW,
      );
      let bytes;
      try {
        const fileStat = await handle.stat();
        if (!fileStat.isFile()) {
          throw new Error(`Plugin tree may contain only regular files and directories: ${fullPath}`);
        }
        if (totalBytes + fileStat.size > MAX_PLUGIN_BYTES) {
          throw new Error(`Plugin tree exceeds ${MAX_PLUGIN_BYTES} bytes (16 MiB).`);
        }
        bytes = await handle.readFile();
        if (bytes.byteLength !== fileStat.size) {
          throw new Error(`Plugin file changed while reading: ${fullPath}`);
        }
      } finally {
        await handle.close();
      }
      totalBytes += bytes.byteLength;
      const relativePath = NodePath.relative(root, fullPath).split(NodePath.sep).join("/");
      files.push({ relativePath, bytes });
    }
  }

  await walk(root);
  return {
    files,
    totalBytes,
    examinedCount,
    sha256: fingerprintPluginFiles(files),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(NodePath.resolve(process.argv[1])).href) {
  const targetDir = process.argv[2] ?? "dist/plugin";
  const result = await collectPluginTree(targetDir);
  console.log(
    JSON.stringify(
      {
        algorithm: "t3-plugin-tree-v1",
        directory: NodePath.resolve(targetDir),
        files: result.files.length,
        totalBytes: result.totalBytes,
        sha256: result.sha256,
      },
      null,
      2,
    ),
  );
}
