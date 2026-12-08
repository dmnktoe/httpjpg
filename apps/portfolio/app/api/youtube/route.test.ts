// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
const { env } = vi.hoisted(() => ({
  env: { YOUTUBE_API_KEY: "secret" } as Record<string, string | undefined>,
}));

vi.mock("@httpjpg/env", () => ({ env }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const { getConfig, fetchYoutubeStatus, isYoutubeChannelId, enforceRateLimit } = vi.hoisted(() => ({
  getConfig: vi.fn(),
  fetchYoutubeStatus: vi.fn(),
  isYoutubeChannelId: vi.fn(() => true),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/youtube", () => ({ fetchYoutubeStatus, isYoutubeChannelId }));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  getWidgetConfig.mockResolvedValue({ youtubeEnabled: true });
  vi.clearAllMocks();
  env.YOUTUBE_API_KEY = "secret";
  isYoutubeChannelId.mockReturnValue(true);
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/youtube", () => {
  it("answers 501 without asking upstream while the widget is off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ youtubeEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchYoutubeStatus).not.toHaveBeenCalled();
  });

  it("returns the channel and uploads when configured", async () => {
    getConfig.mockResolvedValueOnce({ youtube_channel_id: "UC_x5XG1OV2P6uZZ5FSM9Ttw" });
    fetchYoutubeStatus.mockResolvedValueOnce({
      ok: true,
      status: { channel: { title: "dom" }, videos: [] },
    });

    const response = await GET(request);

    expect(fetchYoutubeStatus).toHaveBeenCalledWith("UC_x5XG1OV2P6uZZ5FSM9Ttw", "secret");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ channel: { title: "dom" }, videos: [] });
  });

  it("caches the response at the edge for an hour", async () => {
    getConfig.mockResolvedValueOnce({ youtube_channel_id: "UC_x5XG1OV2P6uZZ5FSM9Ttw" });
    fetchYoutubeStatus.mockResolvedValueOnce({ ok: true, status: { channel: {}, videos: [] } });

    const response = await GET(request);

    expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
  });

  it("returns 501 without an api key, before touching Storyblok", async () => {
    env.YOUTUBE_API_KEY = undefined;

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(getConfig).not.toHaveBeenCalled();
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValueOnce({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
  });

  it("ignores a malformed username from config", async () => {
    getConfig.mockResolvedValueOnce({ youtube_channel_id: "@dom" });
    isYoutubeChannelId.mockReturnValue(false);

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchYoutubeStatus).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(503);
  });

  it("propagates an upstream failure", async () => {
    getConfig.mockResolvedValueOnce({ youtube_channel_id: "UC_x5XG1OV2P6uZZ5FSM9Ttw" });
    fetchYoutubeStatus.mockResolvedValueOnce({ ok: false, status: 403, message: "bad key" });

    const response = await GET(request);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ message: "bad key" });
  });

  it("reports unexpected errors and returns a 500", async () => {
    getConfig.mockResolvedValueOnce({ youtube_channel_id: "UC_x5XG1OV2P6uZZ5FSM9Ttw" });
    fetchYoutubeStatus.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
