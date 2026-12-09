import path from "node:path";
import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rootPath = path.resolve(process.cwd(), "../..");
const uiPackagePath = path.resolve(rootPath, "packages/ui");
const tokensPackagePath = path.resolve(rootPath, "packages/tokens");
const consentPackagePath = path.resolve(rootPath, "packages/consent");

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.@(ts|tsx)"],
  storySorts: [
    {
      order: [
        "Introduction",
        "Foundations",
        [
          "Colors",
          "Typography",
          "Spacing",
          "Sizes",
          "Border Radius",
          "Shadows",
          "Opacity",
          "Z-Index",
          "Transitions",
        ],
        "Layout",
        "Typography",
        "Navigation",
        "Inputs",
        "Media",
        "Motion",
        "Display",
        "Widgets",
        "Utilities",
      ],
    },
  ],
  addons: [getAbsolutePath("@storybook/addon-docs")],
  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },
  // Same public files the site serves, so `/images/footer/cloudflare_logo.png` resolves.
  staticDirs: [path.resolve(__dirname, "../../portfolio/public")],
  core: {
    disableTelemetry: true,
  },
  async viteFinal(config) {
    return mergeConfig(config, {
      build: {
        target: "esnext",
      },
      resolve: {
        alias: {
          "@httpjpg/ui/styles.css": path.resolve(uiPackagePath, "styles.css"),
          "@httpjpg/ui/dock": path.resolve(uiPackagePath, "src/components/dock/dock.tsx"),
          "@httpjpg/ui": path.resolve(uiPackagePath, "src"),
          "@httpjpg/tokens/dist/tokens.css": path.resolve(tokensPackagePath, "dist/tokens.css"),
          "@httpjpg/tokens": path.resolve(tokensPackagePath, "src"),
          "@httpjpg/consent": path.resolve(consentPackagePath, "src"),
          "styled-system": path.resolve(uiPackagePath, "styled-system"),
          "next/link": path.resolve(__dirname, "next-link-mock.tsx"),
          "next/navigation": path.resolve(__dirname, "next-navigation-mock.ts"),
        },
        preserveSymlinks: false,
      },
      optimizeDeps: {
        include: ["@httpjpg/tokens"],
        exclude: ["@httpjpg/ui"],
      },
      server: {
        fs: {
          allow: [rootPath],
        },
      },
    });
  },
};

export default config;

// pnpm keeps each package beside its own dependencies, so Storybook gets the
// folder it resolves from here rather than a bare name it would resolve elsewhere.
function getAbsolutePath(value: string): string {
  return path.dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
