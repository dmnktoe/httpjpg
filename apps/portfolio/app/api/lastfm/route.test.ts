// @vitest-environment node
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
const { env } = vi.hoisted(() => ({
  env: { LASTFM_API_KEY: "secret" } as Record<string, string | undefined>,
}));

vi.mock("@httpjpg/env", () => ({ env }));

vi.mock("next/headers", () => ({
  draftMode: vi.fn(async () => ({ isEnabled: false })),
}));

vi.mock("@httpjpg/observability/sentry/server.ts", () => ({
  captureServerException: vi.fn(),
}));

const {
  getConfig,
  fetchLastfmScrobbles,
  isLastfmUsername,
  enforceRateLimit,
  readListenbrainzScrobbles,
} = vi.hoisted(() => ({
  getConfig: vi.fn(),
  fetchLastfmScrobbles: vi.fn(),
  isLastfmUsername: vi.fn(() => true),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readListenbrainzScrobbles: vi.fn(),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/integrations/lastfm", () => ({ fetchLastfmScrobbles, isLastfmUsername }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { lastfm: 60 },
  readListenbrainzScrobbles,
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  env.LASTFM_API_KEY = "secret";
  isLastfmUsername.mockReturnValue(true);
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/lastfm", () => {
  it("returns the scrobbles when configured", async () => {
    getConfig.mockResolvedValue({ lastfm_username: "dom" });
    fetchLastfmScrobbles.mockResolvedValueOnce({
      ok: true,
      tracks: [{ title: "Teardrop" }],
      total: 42,
    });

    const response = await GET(request);

    expect(fetchLastfmScrobbles).toHaveBeenCalledWith("dom", "secret");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      tracks: [{ title: "Teardrop" }],
      total: 42,
      playCount: null,
      source: "lastfm",
    });
  });

  it("caches the response at the edge for a minute", async () => {
    getConfig.mockResolvedValue({ lastfm_username: "dom" });
    fetchLastfmScrobbles.mockResolvedValueOnce({ ok: true, tracks: [], total: null });

    const response = await GET(request);

    expect(response.headers.get("Cache-Control")).toContain("s-maxage=60");
  });

  it("returns 501 without an api key when no ListenBrainz user is set", async () => {
    env.LASTFM_API_KEY = undefined;
    getConfig.mockResolvedValue({ lastfm_username: "dom" });

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchLastfmScrobbles).not.toHaveBeenCalled();
  });

  it("reads ListenBrainz instead when its username is set, without a Last.fm key", async () => {
    env.LASTFM_API_KEY = undefined;
    getConfig.mockResolvedValue({ listenbrainz_username: "dom", lastfm_username: "dom" });
    readListenbrainzScrobbles.mockResolvedValueOnce({
      tracks: [{ title: "Teardrop" }],
      total: 48213,
      playCount: 12,
      source: "listenbrainz",
    });

    const response = await GET(request);

    expect(readListenbrainzScrobbles).toHaveBeenCalledWith("dom");
    expect(fetchLastfmScrobbles).not.toHaveBeenCalled();
    await expect(response.json()).resolves.toEqual({
      tracks: [{ title: "Teardrop" }],
      total: 48213,
      playCount: 12,
      source: "listenbrainz",
    });
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=60");
  });

  it("answers 502 when ListenBrainz has nothing for the user", async () => {
    getConfig.mockResolvedValue({ listenbrainz_username: "ghost" });
    readListenbrainzScrobbles.mockResolvedValueOnce(null);

    const response = await GET(request);

    expect(response.status).toBe(502);
    await expect(response.json()).resolves.toMatchObject({
      message: expect.stringContaining("listenbrainz_username"),
    });
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValue({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
  });

  it("ignores a malformed username from config", async () => {
    getConfig.mockResolvedValue({ lastfm_username: "dom&method=x" });
    isLastfmUsername.mockReturnValue(false);

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(fetchLastfmScrobbles).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValue(null);

    const response = await GET(request);

    expect(response.status).toBe(503);
  });

  it("propagates an upstream failure", async () => {
    getConfig.mockResolvedValue({ lastfm_username: "dom" });
    fetchLastfmScrobbles.mockResolvedValueOnce({ ok: false, status: 403, message: "bad key" });

    const response = await GET(request);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ message: "bad key" });
  });

  it("reports unexpected errors and returns a 500", async () => {
    getConfig.mockResolvedValue({ lastfm_username: "dom" });
    fetchLastfmScrobbles.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
