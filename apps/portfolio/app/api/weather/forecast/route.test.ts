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

vi.mock("@httpjpg/env", () => ({
  env: { WEATHER_LATITUDE: 1, WEATHER_LONGITUDE: 2, WEATHER_PLACE: "Kassel" },
}));

const { enforceRateLimit, readWeatherForecast } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readWeatherForecast: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/queries/widget-status", () => ({
  readWeatherForecast,
  WIDGET_MAX_AGE: { weather: 900 },
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ weatherDashboardEnabled: true });
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/weather/forecast", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ weatherDashboardEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readWeatherForecast).not.toHaveBeenCalled();
  });

  it("returns the place, the sky now and the days ahead", async () => {
    readWeatherForecast.mockResolvedValueOnce({
      ok: true,
      temperature: 7.4,
      kind: "partly",
      condition: "partly cloudy",
      isDay: false,
      high: 9,
      low: 2,
      days: [{ date: "2026-12-04", kind: "rain", high: 8, low: 3 }],
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      place: "Kassel",
      temperature: 7.4,
      kind: "partly",
      condition: "partly cloudy",
      isDay: false,
      high: 9,
      low: 2,
      days: [{ date: "2026-12-04", kind: "rain", high: 8, low: 3 }],
    });
    expect(readWeatherForecast).toHaveBeenCalledWith(1, 2);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=900");
  });

  it("passes an upstream failure on", async () => {
    readWeatherForecast.mockResolvedValueOnce({ ok: false, status: 502, message: "down" });

    const response = await GET(request);

    expect(response.status).toBe(502);
  });

  it("answers 500 when the read throws", async () => {
    readWeatherForecast.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
  });
});
