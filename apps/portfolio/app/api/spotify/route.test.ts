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
  env: {
    SPOTIFY_CLIENT_ID: "id",
    SPOTIFY_CLIENT_SECRET: "secret",
    SPOTIFY_REFRESH_TOKEN: "refresh",
  } as Record<string, string | undefined>,
}));
vi.mock("@httpjpg/env", () => ({ env }));

const { getWidgetConfig, enforceRateLimit, readSpotifyStatus } = vi.hoisted(() => ({
  getWidgetConfig: vi.fn(),
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readSpotifyStatus: vi.fn(),
}));

vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/queries/widget-status", () => ({
  WIDGET_MAX_AGE: { spotify: 30 },
  readSpotifyStatus,
}));

import { captureServerException } from "@httpjpg/observability/sentry/server.ts";
import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;
const TRACK = {
  title: "Teardrop",
  artist: "Massive Attack",
  image: "data:image/png;base64,AAAA",
  url: "https://open.spotify.com/track/1",
  isPlaying: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ spotifyStatusEnabled: true });
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/spotify", () => {
  it("answers 501 without asking Spotify while the line is off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ spotifyStatusEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readSpotifyStatus).not.toHaveBeenCalled();
  });

  it("returns the track that is on, cached at the edge for the line's age", async () => {
    readSpotifyStatus.mockResolvedValueOnce({ ok: true, track: TRACK });

    const response = await GET(request);

    expect(readSpotifyStatus).toHaveBeenCalledWith("id", "secret", "refresh");
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ track: TRACK });
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=30");
  });

  it("answers an empty track, not an error, while nothing is on", async () => {
    readSpotifyStatus.mockResolvedValueOnce({ ok: true, track: null });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ track: null });
  });

  it("propagates an upstream failure", async () => {
    readSpotifyStatus.mockResolvedValueOnce({ ok: false, status: 403, message: "no scope" });

    const response = await GET(request);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toMatchObject({ message: "no scope" });
  });

  it("reports unexpected errors and returns a 500", async () => {
    readSpotifyStatus.mockRejectedValueOnce(new Error("boom"));

    const response = await GET(request);

    expect(response.status).toBe(500);
    expect(captureServerException).toHaveBeenCalledOnce();
  });
});
