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

const { enforceRateLimit, readSchalkeMatchday } = vi.hoisted(() => ({
  enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
  readSchalkeMatchday: vi.fn(),
}));

vi.mock("@/lib/queries/config", () => ({ getConfig: vi.fn() }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
vi.mock("@/lib/queries/widget-status", () => ({
  readSchalkeMatchday,
  WIDGET_MAX_AGE: { schalke: 900 },
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

const MATCHDAY = {
  last: { home: "Hoffenheim", away: "S04", homeGoals: 2, awayGoals: 1, outcome: "loss" },
  next: { home: "S04", away: "Köln", kickoff: "2026-11-21T17:30:00Z", competition: "bl1" },
  standing: { position: 17, previousPosition: 16, trend: "down", points: 6 },
  url: "https://schalke04.de",
};

beforeEach(() => {
  vi.clearAllMocks();
  enforceRateLimit.mockResolvedValue(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/schalke/matchday", () => {
  it("returns the last result, the next match and the table", async () => {
    readSchalkeMatchday.mockResolvedValueOnce({ ok: true, ...MATCHDAY });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(MATCHDAY);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=900");
  });

  it("short-circuits when rate limited", async () => {
    enforceRateLimit.mockResolvedValueOnce(new Response(null, { status: 429 }) as never);

    const response = await GET(request);

    expect(response.status).toBe(429);
    expect(readSchalkeMatchday).not.toHaveBeenCalled();
  });

  it("propagates the upstream status", async () => {
    readSchalkeMatchday.mockResolvedValueOnce({ ok: false, status: 504, message: "timed out" });

    const response = await GET(request);

    expect(response.status).toBe(504);
  });
});
