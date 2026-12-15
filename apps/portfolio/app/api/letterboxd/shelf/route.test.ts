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

const { getConfig, enforceRateLimit, readLetterboxdShelf, isLetterboxdUsername } = vi.hoisted(
  () => ({
    getConfig: vi.fn(),
    enforceRateLimit: vi.fn(async (): Promise<Response | null> => null),
    readLetterboxdShelf: vi.fn(),
    isLetterboxdUsername: vi.fn(() => true),
  }),
);

vi.mock("@/lib/queries/config", () => ({ getConfig }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit }));
const { getWidgetConfig } = vi.hoisted(() => ({ getWidgetConfig: vi.fn() }));
vi.mock("@/lib/queries/widgets", () => ({ getWidgetConfig }));
vi.mock("@/lib/integrations/letterboxd", () => ({ isLetterboxdUsername }));
vi.mock("@/lib/queries/widget-status", () => ({
  readLetterboxdShelf,
  WIDGET_MAX_AGE: { letterboxd: 300 },
}));

import type { NextRequest } from "next/server";

import { GET } from "./route";

const request = {} as NextRequest;

beforeEach(() => {
  vi.clearAllMocks();
  getWidgetConfig.mockResolvedValue({ videoStoreEnabled: true });
  enforceRateLimit.mockResolvedValue(null);
  isLetterboxdUsername.mockReturnValue(true);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/letterboxd/shelf", () => {
  it("answers 501 without asking upstream while it is switched off", async () => {
    getWidgetConfig.mockResolvedValueOnce({ videoStoreEnabled: false });

    const response = await GET(request);

    expect(response.status).toBe(501);
    await expect(response.json()).resolves.toMatchObject({ error: "not_configured" });
    expect(readLetterboxdShelf).not.toHaveBeenCalled();
  });

  it("returns the latest films with their posters", async () => {
    getConfig.mockResolvedValueOnce({ letterboxd_username: "dom" });
    readLetterboxdShelf.mockResolvedValueOnce({
      ok: true,
      films: [{ title: "Dune: Part Two", poster: "data:image/webp;base64,AA" }],
    });

    const response = await GET(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      films: [{ title: "Dune: Part Two", poster: "data:image/webp;base64,AA" }],
    });
    expect(readLetterboxdShelf).toHaveBeenCalledWith("dom");
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=300");
  });

  it("returns 501 when no username is configured", async () => {
    getConfig.mockResolvedValueOnce({});

    const response = await GET(request);

    expect(response.status).toBe(501);
    expect(readLetterboxdShelf).not.toHaveBeenCalled();
  });

  it("returns 503 when the config story cannot be read", async () => {
    getConfig.mockResolvedValueOnce(null);

    expect((await GET(request)).status).toBe(503);
  });

  it("propagates the upstream status", async () => {
    getConfig.mockResolvedValueOnce({ letterboxd_username: "dom" });
    readLetterboxdShelf.mockResolvedValueOnce({ ok: false, status: 404, message: "profile" });

    const response = await GET(request);

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toMatchObject({ message: "profile" });
  });
});
