// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@httpjpg/env", () => ({
  env: { WEATHER_LATITUDE: 1, WEATHER_LONGITUDE: 2 },
}));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { readWeatherForecast, enforceRateLimit } = vi.hoisted(() => ({
  readWeatherForecast: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
}));

vi.mock("@/lib/queries/widget-status", () => ({
  readWeatherForecast,
  WIDGET_MAX_AGE: { weather: 900 },
}));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/weather", () => {
  it("returns the sky now from the forecast the dashboard reads", async () => {
    readWeatherForecast.mockResolvedValueOnce({
      ok: true,
      temperature: 21,
      code: 0,
      kind: "clear",
      condition: "clear",
      isDay: false,
      high: 23,
      low: 12,
      days: [],
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      temperature: 21,
      code: 0,
      emoji: "🌙",
      condition: "clear",
      isDay: false,
    });
    expect(readWeatherForecast).toHaveBeenCalledWith(1, 2);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=900");
  });

  it("propagates the upstream status when the fetch is not ok", async () => {
    readWeatherForecast.mockResolvedValueOnce({ ok: false, status: 502, message: "bad gateway" });

    const response = await GET(request);

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({ error: "upstream_unavailable" });
  });

  it("short-circuits when rate limited", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }) as never);

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(readWeatherForecast).not.toHaveBeenCalled();
  });

  it("returns a 500 and reports unexpected errors", async () => {
    readWeatherForecast.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
