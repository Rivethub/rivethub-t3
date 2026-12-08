import * as NodeFSP from "node:fs/promises";
import * as NodePath from "node:path";
import { compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import * as Esbuild from "esbuild";

import { findUnscopedCss, scopeCss } from "./scope-css.mjs";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "..");
const APP_SRC = NodePath.join(REPO_ROOT, "vendor/rivethub-app/apps/web/src");
const ADAPTER = NodePath.join(REPO_ROOT, "src/adapters/rivethub-web");
/**
 * Modules that replace upstream's. The sync leaves the originals out, and this overlay joins the two trees the
 * way `rootDirs` in tsconfig.json does for the type checker.
 */
const REPLACEMENTS = NodePath.join(ADAPTER, "replacements");

async function firstFile(base) {
  for (const extension of ["", ".ts", ".tsx"]) {
    const info = await NodeFSP.stat(base + extension).catch(() => null);
    if (info?.isFile()) return base + extension;
  }
  return null;
}

export async function buildWebCss() {
  const compiler = await compile(await NodeFSP.readFile(NodePath.join(APP_SRC, "styles.css"), "utf8"), {
    base: APP_SRC,
    onDependency: () => {},
  });
  const scanner = new Scanner({
    sources: [
      { base: APP_SRC, pattern: "**/*.{ts,tsx}", negated: false },
      { base: REPLACEMENTS, pattern: "**/*.{ts,tsx}", negated: false },
    ],
  });
  const flat = optimize(compiler.build(scanner.scan().sort())).code;
  const { code } = await Esbuild.transform(scopeCss(flat), { loader: "css", minify: true, target: "chrome120" });
  const unscoped = findUnscopedCss(code);
  if (unscoped.length > 0) throw new Error(`CSS reaches outside .rh-web-root: ${unscoped.slice(0, 5).join(" | ")}`);
  return code;
}

/** The esbuild options that turn the vendored RivetHub app into part of the plugin's web entry. */
export const rivethubWebOptions = {
  inject: [NodePath.join(ADAPTER, "globals.ts")],
  define: {
    "process.env.NODE_ENV": '"production"',
    "window.addEventListener": "rhAddWindowListener",
    "window.removeEventListener": "rhRemoveWindowListener",
    "window.sessionStorage": "rhMemoryStorage",
    sessionStorage: "rhMemoryStorage",
  },
  plugins: [
    {
      name: "rivethub-web",
      setup(build) {
        build.onResolve({ filter: /^virtual:rivethub-web\.css$/ }, ({ path }) => ({ path, namespace: "rivethub-css" }));
        build.onLoad({ filter: /.*/, namespace: "rivethub-css" }, async () => ({ contents: await buildWebCss(), loader: "text" }));
        // CommonJS dependencies call require("react"), which an ES module cannot do at run time.
        build.onResolve({ filter: /^react$/ }, ({ kind, path }) =>
          kind === "require-call" ? { path, namespace: "required-react" } : undefined,
        );
        build.onLoad({ filter: /.*/, namespace: "required-react" }, () => ({ contents: 'export * from "react";' }));
        build.onResolve({ filter: /^\.{1,2}\// }, async ({ path, importer, resolveDir }) => {
          if (/[\\/]router-core[\\/]/.test(importer) && path.endsWith("/scroll-restoration.js")) {
            return { path: NodePath.join(ADAPTER, "scrollRestoration.ts") };
          }
          const target = NodePath.resolve(resolveDir, path);
          for (const [tree, other] of [[APP_SRC, REPLACEMENTS], [REPLACEMENTS, APP_SRC]]) {
            if (!importer.startsWith(tree + NodePath.sep) || !target.startsWith(tree + NodePath.sep)) continue;
            if (await firstFile(target)) return undefined;
            const overlaid = await firstFile(NodePath.join(other, NodePath.relative(tree, target)));
            return overlaid ? { path: overlaid } : undefined;
          }
          return undefined;
        });
      },
    },
  ],
};

const FORBIDDEN = [
  ["react-dom", /react-dom|createPortal|ReactDOM/],
  ["a run-time require", /Dynamic require of/],
  ["a webview", /["'`]webview["'`]|<webview/],
  ["session storage", /\bsessionStorage\b/],
  ["the rh-csrf token key", /rh-csrf/],
  ["the document theme", /documentElement\.dataset|meta\[name=["']theme-color/],
];

/** Lists what must never ship in web.js. */
export function findForbiddenWebCode(source) {
  return FORBIDDEN.filter(([, pattern]) => pattern.test(source)).map(([name]) => name);
}
