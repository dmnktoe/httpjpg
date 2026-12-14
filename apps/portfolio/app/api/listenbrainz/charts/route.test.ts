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
  env: { LISTENBRAINZ_TOKEN: "tok" } as Record<string, string | undefined>,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { getConfig, enforceRateLimit, readListenbrainzCharts } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readListenbrainzCharts: vi.fn(),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/queries/widget-status", () => ({
  readListenbrainzCharts,
  WIDGET_MAX_AGE: { listenbrainzStats: 3600 },
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

const CHART = { artists: [], releases: [], recordings: [], activity: [], cover: null };
const CHARTS = {
  week: { ...CHART, artists: [{ name: "Burial", artist: null, count: 12, url: null }] },
  month: CHART,
  allTime: CHART,
};

beforeEach(() => {
  vi.clearAllMocks();
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/listenbrainz/charts", () => {
  it("returns the charts with the profile they come from", async () => {
    getConfig.mockResolvedValue({ jukebox_enabled: true, listenbrainz_username: "user" });
    readListenbrainzCharts.mockResolvedValueOnce({ ok: true, charts: CHARTS });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ...CHARTS,
      profileUrl: "https://listenbrainz.org/user/user/",
    });
    expect(readListenbrainzCharts).toHaveBeenCalledWith("user", "tok");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
  });

  it("returns 501 while the jukebox is switched off", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "user" });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readListenbrainzCharts).not.toHaveBeenCalled();
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValue({ jukebox_enabled: true });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readListenbrainzCharts).not.toHaveBeenCalled();
  });

  it("returns 501 for a username that is no ListenBrainz name", async () => {
    getConfig.mockResolvedValue({ jukebox_enabled: true, listenbrainz_username: "../stats" });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readListenbrainzCharts).not.toHaveBeenCalled();
  });

  it("hands on an upstream failure", async () => {
    getConfig.mockResolvedValue({ jukebox_enabled: true, listenbrainz_username: "user" });
    readListenbrainzCharts.mockResolvedValueOnce({ ok: false, status: 503, message: "busy" });

    const response = await GET(request);

    expect(response.status).toBe(503);
  });

  it("answers the rate limit before it reads anything", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }));

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(readListenbrainzCharts).not.toHaveBeenCalled();
  });
});
