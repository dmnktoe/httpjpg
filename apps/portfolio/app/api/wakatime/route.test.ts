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

const { enforceRateLimit, readWakatimeWeek } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readWakatimeWeek: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { wakatime: 1800 },
  readWakatimeWeek,
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ wakatimeEnabled: true });
  env.WAKATIME_API_KEY = "waka_key";
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/wakatime", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ wakatimeEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readWakatimeWeek).not.toHaveBeenCalled();
  });

  it("returns the week", async () => {
    readWakatimeWeek.mockResolvedValueOnce({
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
    expect(readWakatimeWeek).toHaveBeenCalledWith("waka_key");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=1800");
  });

  it("names the missing key", async () => {
    env.WAKATIME_API_KEY = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("WAKATIME_API_KEY"),
    });
    expect(readWakatimeWeek).not.toHaveBeenCalled();
  });

  it("passes WakaTime's own reason on", async () => {
    readWakatimeWeek.mockResolvedValueOnce({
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
