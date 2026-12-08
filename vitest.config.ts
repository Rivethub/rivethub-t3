import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const packages = fileURLToPath(new URL("./vendor/rivethub-app/packages/", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@rivethub\/(contracts|client)$/, replacement: `${packages}$1/src/index.ts` },
    ],
  },
});
