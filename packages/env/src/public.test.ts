// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

async function loadPublicEnv() {
  vi.resetModules();
  const { publicEnv } = await import("./public");
  return publicEnv;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("publicEnv", () => {
  it("reads empty values as unset and falls back to the home time zone", async () => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "");
    vi.stubEnv("NEXT_PUBLIC_UMAMI_ID", "");
    vi.stubEnv("NEXT_PUBLIC_WEATHER_TIMEZONE", "");

    const publicEnv = await loadPublicEnv();

    expect(publicEnv.NEXT_PUBLIC_SENTRY_DSN).toBeUndefined();
    expect(publicEnv.NEXT_PUBLIC_UMAMI_ID).toBeUndefined();
    expect(publicEnv.NEXT_PUBLIC_WEATHER_TIMEZONE).toBe("Europe/Berlin");
  });

  it.each([
    ["true", true],
    [" TRUE ", true],
    ["1", true],
    ["false", false],
    ["yes", false],
  ])("reads SENTRY_ENABLE_IN_DEV %j as %s, as the schema does", async (value, expected) => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV", value);

    const publicEnv = await loadPublicEnv();

    expect(publicEnv.NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV).toBe(expected);
  });
});
