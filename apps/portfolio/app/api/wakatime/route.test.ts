// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { env } = vi.hoisted(() => ({
  env: { WAKATIME_API_KEY: "waka_key" } as Record<string, string | undefined>,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { enforceRateLimit, fetchWakatimeWeek } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  fetchWakatimeWeek: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/integrations/wakatime", () => ({ fetchWakatimeWeek }));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  env.WAKATIME_API_KEY = "waka_key";
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/wakatime", () => {
  it("returns the week", async () => {
    fetchWakatimeWeek.mockResolvedValueOnce({
      ok: true,
      totalSeconds: 87180,
      topLanguage: "TypeScript",
      profileUrl: "https://wakatime.com/@dmnktoe",
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      totalSeconds: 87180,
      topLanguage: "TypeScript",
      profileUrl: "https://wakatime.com/@dmnktoe",
    });
    expect(fetchWakatimeWeek).toHaveBeenCalledWith("waka_key");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=1800");
  });

  it("names the missing key", async () => {
    env.WAKATIME_API_KEY = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("WAKATIME_API_KEY"),
    });
    expect(fetchWakatimeWeek).not.toHaveBeenCalled();
  });

  it("passes WakaTime's own reason on", async () => {
    fetchWakatimeWeek.mockResolvedValueOnce({
      ok: false,
      status: 503,
      message: "WakaTime has not added up the week yet.",
    });

    const response = await GET(request);

    expect(response.status).toBeGreaterThanOrEqual(500);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("WakaTime has not added up the week yet."),
    });
  });
});
