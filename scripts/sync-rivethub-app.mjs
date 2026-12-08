import { execFileSync } from "node:child_process";
import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");
const SOURCE = NodePath.resolve(process.env.RIVETHUB_APP_DIR ?? NodePath.join(REPO_ROOT, "..", "rivethub-app"));
const TARGET = NodePath.join(REPO_ROOT, "vendor", "rivethub-app");

/** The plugin ships its own version of these modules, at the same path under this directory. */
const REPLACEMENTS = NodePath.join(REPO_ROOT, "src", "adapters", "rivethub-web", "replacements");
const replaced = (await NodeFSP.readdir(REPLACEMENTS, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => NodePath.relative(REPLACEMENTS, NodePath.join(entry.parentPath, entry.name)).split(NodePath.sep).join("/"))
  .map((file) => `apps/web/src/${file}`)
  .sort();

const ROOTS = [
  "packages/contracts/src",
  "packages/client/src",
  "packages/client-runtime/src",
  "apps/web/src",
];
/** The browser entry point, the dev-only sample world and the tests never run inside T3. */
const SKIP = /^apps\/web\/src\/(?:main\.tsx$|dev\/|test\/)|\.test\.tsx?$/;

const git = (...args) => execFileSync("git", ["-C", SOURCE, ...args], { encoding: "utf8" }).trim();

const license = await NodeFSP.readFile(NodePath.join(SOURCE, "LICENSE"), "utf8");
if (!/Apache License\s+Version 2\.0/.test(license)) {
  throw new Error(`${SOURCE}/LICENSE is not Apache-2.0. Refusing to vendor it.`);
}
if (git("status", "--porcelain", "--", "LICENSE", ...ROOTS)) {
  throw new Error(`${SOURCE} has uncommitted changes, so the snapshot could not name its source commit.`);
}
const files = git("ls-files", "--", ...ROOTS).split("\n").filter((file) => file && !SKIP.test(file) && !replaced.includes(file)).sort();
if (files.length === 0) throw new Error(`No RivetHub app sources found in ${SOURCE}.`);

// A changed blob in the diff of SOURCE.json means the plugin's replacement needs a look.
const replacedBlobs = Object.fromEntries(replaced.map((file) => [file, git("rev-parse", `HEAD:${file}`)]));

const stage = `${TARGET}.stage`;
await NodeFSP.rm(stage, { recursive: true, force: true });
for (const file of files) {
  const to = NodePath.join(stage, file);
  await NodeFSP.mkdir(NodePath.dirname(to), { recursive: true });
  await NodeFSP.copyFile(NodePath.join(SOURCE, file), to);
}
await NodeFSP.writeFile(NodePath.join(stage, "LICENSE"), license);
await NodeFSP.copyFile(NodePath.join(SOURCE, "NOTICE"), NodePath.join(stage, "NOTICE")).catch((error) => {
  if (error.code !== "ENOENT") throw error;
});
const commit = git("rev-parse", "HEAD");
await NodeFSP.writeFile(
  NodePath.join(stage, "SOURCE.json"),
  `${JSON.stringify({ repository: "Rivethub/rivethub-app", commit, license: "Apache-2.0", files: files.length, replaced: replacedBlobs }, null, 2)}\n`,
);
await NodeFSP.writeFile(
  NodePath.join(stage, "README.md"),
  `# Vendored RivetHub app

Unmodified source from \`Rivethub/rivethub-app\` at commit \`${commit}\`, under the Apache License 2.0 in \`LICENSE\`.

Do not edit these files. Run \`pnpm sync:rivethub-app\` to refresh them. \`SOURCE.json\` lists the modules left out because the plugin replaces them in \`src/adapters/rivethub-web/replacements\`.
`,
);
await NodeFSP.rm(TARGET, { recursive: true, force: true });
await NodeFSP.rename(stage, TARGET);
console.log(`Vendored ${files.length} files from ${commit}.`);
