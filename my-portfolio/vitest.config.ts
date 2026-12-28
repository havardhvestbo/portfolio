import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // postcss.config.mjs is written for Next, and Vite cannot read it. Tests do not need styles.
  css: { postcss: { plugins: [] } },
  test: {
    setupFiles: ["./vitest.setup.ts"],
  },
});
