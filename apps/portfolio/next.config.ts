import { execSync } from "node:child_process";

import { codecovNextJSWebpackPlugin } from "@codecov/nextjs-webpack-plugin";
import { env } from "@httpjpg/env";
import { CACHE_LIFE } from "@httpjpg/storyblok-next/cache-life";
import type { NextConfig } from "next";

const GITHUB_REPO = "dmnktoe/httpjpg";

async function fetchLatestReleaseTag(): Promise<string | undefined> {
  try {
    const headers: Record<string, string> = {
      "User-Agent": "httpjpg-build",
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return undefined;
    const json = (await res.json()) as { tag_name?: string };
    return json.tag_name;
  } catch {
    return undefined;
  }
}

async function resolveAppVersion(): Promise<string> {
  if (process.env.NEXT_PUBLIC_APP_VERSION) {
    return process.env.NEXT_PUBLIC_APP_VERSION;
  }
  try {
    const tag = execSync("git describe --tags --abbrev=0", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (tag) return tag;
  } catch {
    // No local tags: fall back to the GitHub release.
  }
  const releaseTag = await fetchLatestReleaseTag();
  if (releaseTag) return releaseTag;
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  if (process.env.SOURCE_COMMIT) return process.env.SOURCE_COMMIT;
  if (process.env.COOLIFY_GIT_COMMIT_SHA) return process.env.COOLIFY_GIT_COMMIT_SHA;
  try {
    return execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "dev";
  }
}

function resolveCommitSha(): string {
  const fromCi =
    process.env.GITHUB_SHA ?? process.env.SOURCE_COMMIT ?? process.env.COOLIFY_GIT_COMMIT_SHA;
  if (fromCi) {
    return fromCi;
  }
  try {
    return execSync("git rev-parse HEAD", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "";
  }
}

export default async (): Promise<NextConfig> => {
  const config: NextConfig = {
    cacheComponents: true,
    partialPrefetching: true,
    cacheLife: CACHE_LIFE,
    // No generated AGENTS.md per app; the root one is the guide.
    agentRules: false,
    // The live preview posts the whole story to its action, the home with every work its
    // list resolves; 1 MB is the default. Outside draft mode the action refuses to render.
    experimental: { serverActions: { bodySizeLimit: "4mb" } },

    transpilePackages: [
      "@httpjpg/ui",
      "@httpjpg/tokens",
      "@httpjpg/env",
      "@httpjpg/storyblok-api",
      "@httpjpg/storyblok-next",
      "@httpjpg/storyblok-utils",
    ],

    env: {
      NEXT_PUBLIC_APP_VERSION: await resolveAppVersion(),
      NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
      NEXT_PUBLIC_COMMIT_SHA: resolveCommitSha(),
    },

    images: {
      formats: ["image/avif", "image/webp"],
      remotePatterns: [
        { protocol: "https", hostname: "a.storyblok.com" },
        { protocol: "https", hostname: "a2.storyblok.com" },
      ],
    },

    reactStrictMode: true,
    productionBrowserSourceMaps: true,

    async rewrites() {
      return [
        { source: "/draft", destination: "/api/draft" },
        { source: "/exit-draft", destination: "/api/exit-draft" },
      ];
    },

    turbopack: {
      resolveAlias: {
        "styled-system": "../../packages/ui/styled-system",
      },
    },
  };

  if (env.ANALYZE_BUNDLE === "true") {
    config.webpack = (webpackConfig, options) => {
      webpackConfig.plugins.push(
        codecovNextJSWebpackPlugin({
          enableBundleAnalysis: env.CODECOV_TOKEN !== undefined,
          bundleName: "portfolio",
          uploadToken: env.CODECOV_TOKEN,
          webpack: options.webpack,
        }),
      );
      return webpackConfig;
    };
  }

  return config;
};
