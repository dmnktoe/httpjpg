// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { getSentryConfig, type SentryEnv } from "./config";

const PRODUCTION: SentryEnv = {
  dsn: "https://key@sentry.io/1",
  enableInDev: false,
  environment: "production",
  appVersion: undefined,
};

describe("getSentryConfig", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.GITHUB_SHA;
    delete process.env.npm_package_version;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("prefers the app version over GITHUB_SHA and npm_package_version", () => {
    process.env.GITHUB_SHA = "abc123";
    process.env.npm_package_version = "0.0.0";

    const config = getSentryConfig({ ...PRODUCTION, appVersion: "v1.2.3" });

    expect(config.release).toBe("v1.2.3");
  });

  it("resolves release from GITHUB_SHA when available", () => {
    process.env.GITHUB_SHA = "abc123";
    process.env.npm_package_version = "1.0.0";

    expect(getSentryConfig(PRODUCTION).release).toBe("abc123");
  });

  it("falls back to npm_package_version when GITHUB_SHA is absent", () => {
    process.env.npm_package_version = "2.5.0";

    expect(getSentryConfig(PRODUCTION).release).toBe("2.5.0");
  });

  it("returns undefined release when neither is set", () => {
    expect(getSentryConfig(PRODUCTION).release).toBeUndefined();
  });

  it("treats empty GITHUB_SHA as absent and falls back", () => {
    process.env.GITHUB_SHA = "";
    process.env.npm_package_version = "3.0.0";

    expect(getSentryConfig(PRODUCTION).release).toBe("3.0.0");
  });

  it("treats whitespace-only GITHUB_SHA as absent", () => {
    process.env.GITHUB_SHA = "  ";

    expect(getSentryConfig(PRODUCTION).release).toBeUndefined();
  });

  it("is enabled in production with a DSN", () => {
    const config = getSentryConfig(PRODUCTION);

    expect(config.dsn).toBe("https://key@sentry.io/1");
    expect(config.isEnabled).toBe(true);
    expect(config.isProduction).toBe(true);
  });

  it("is disabled without a DSN", () => {
    expect(getSentryConfig({ ...PRODUCTION, dsn: undefined }).isEnabled).toBe(false);
  });

  it("is disabled in development unless asked for", () => {
    const development = { ...PRODUCTION, environment: "development" };

    expect(getSentryConfig(development).isEnabled).toBe(false);
    expect(getSentryConfig({ ...development, enableInDev: true }).isEnabled).toBe(true);
  });
});
