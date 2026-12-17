import path from "node:path";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, type AliasOptions, type Plugin } from "vitest/config";

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

const PORTFOLIO_ROOT = r("./apps/portfolio");
const STUDIO_ROOT = r("./apps/studio");

function appAtAlias(): Plugin {
  return {
    name: "app-at-alias",
    enforce: "pre",
    async resolveId(id, importer, options) {
      if (!id.startsWith("@/")) {
        return;
      }
      const fromStudio =
        typeof importer === "string" &&
        importer.includes(`${path.sep}apps${path.sep}studio${path.sep}`);
      const absolute = path.resolve(fromStudio ? STUDIO_ROOT : PORTFOLIO_ROOT, id.slice(2));
      return this.resolve(absolute, importer, { ...options, skipSelf: true });
    },
  };
}

const UI_SUBPATHS = [
  "dock",
  "buddy-list",
  "dvd-stack",
  "feed-panel",
  "record-crate",
  "tweet-timeline",
];

const alias: AliasOptions = [
  {
    find: "@httpjpg/ui/styles.css",
    replacement: r("./packages/ui/styles.css"),
  },
  ...UI_SUBPATHS.map((name) => ({
    find: `@httpjpg/ui/${name}`,
    replacement: r(`./packages/ui/src/components/${name}/${name}.tsx`),
  })),
  {
    find: "@httpjpg/ui/tokens",
    replacement: r("./packages/ui/styled-system/tokens"),
  },
  {
    find: "@httpjpg/ui",
    replacement: r("./packages/ui/src"),
  },
  {
    find: "styled-system",
    replacement: r("./packages/ui/styled-system"),
  },
];

export default defineConfig({
  plugins: [appAtAlias(), react()],
  test: {
    globals: true,
    environment: "jsdom",
    // Node 25+ defines its own `localStorage` global, which shadows the one jsdom provides.
    execArgv: ["--no-experimental-webstorage"],
    setupFiles: ["./tools/vitest/setup.ts"],
    include: [
      "packages/*/src/**/*.{test,spec}.{ts,tsx}",
      "packages/*/scripts/**/*.{test,spec}.{ts,tsx}",
      "apps/*/src/**/*.{test,spec}.{ts,tsx}",
      "apps/portfolio/{lib,app,components}/**/*.{test,spec}.{ts,tsx}",
      "apps/studio/{components,lib,app}/**/*.{test,spec}.{ts,tsx}",
    ],
    exclude: ["**/node_modules/**", "**/dist/**", "**/.next/**", "**/tests/e2e/**"],
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov", "json"],
      thresholds: {
        statements: 85,
        branches: 85,
        functions: 85,
        lines: 85,
      },
      include: [
        "packages/*/src/**/*.{js,jsx,ts,tsx,mjs}",
        "packages/*/scripts/**/*.{js,jsx,ts,tsx,mjs}",
        "apps/portfolio/app/**/*.{js,jsx,ts,tsx}",
        "apps/portfolio/components/**/*.{js,jsx,ts,tsx}",
        "apps/portfolio/lib/**/*.{js,jsx,ts,tsx}",
        "apps/studio/{app,components,lib}/**/*.{js,jsx,ts,tsx}",
      ],
      exclude: [
        "**/*.d.ts",
        "**/*.{test,spec}.{js,jsx,ts,tsx}",
        "**/node_modules/**",
        "**/.next/**",
        "**/coverage/**",
        "**/dist/**",
        "**/styled-system/**",
        "**/*.recipe.ts",
        "**/index.ts",
        "**/types.ts",
        // These CLI bins boot on import (dotenv + `await main` / `syncX().catch`).
        "packages/credentials/scripts/spotify.ts",
        "packages/credentials/scripts/psn.ts",
        "packages/storyblok-sync/scripts/sync-*.ts",
        "packages/storyblok-sync/scripts/validate-schema.ts",
        "packages/storyblok-sync/scripts/cleanup-duplicate-groups.ts",
        "packages/tokens/scripts/generate-css-vars.ts",
        // Rolldown cannot parse this entry (`import type` after a value import), so v8 reports 0%.
        "apps/portfolio/app/layout.tsx",
      ],
    },
  },
  resolve: {
    alias,
  },
});
