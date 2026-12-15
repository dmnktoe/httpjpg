// @vitest-environment node
import { beforeEach, type MockedFunction, vi } from "vitest";

import { API_USER_AGENT } from "./http";
import { fetchListenbrainzActivity, fetchListenbrainzTop } from "./listenbrainz-charts";
import { pixelateImage } from "./pixelate";

vi.mock("./pixelate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./pixelate")>()),
  pixelateImage: vi.fn(async (source: string | null | undefined) => source ?? null),
}));

global.fetch = vi.fn() as MockedFunction<typeof fetch>;
const mockFetch = global.fetch as MockedFunction<typeof fetch>;

function jsonResponse(body: unknown, ok = true, status = 200): Response {
  const headers = new Headers({ "content-type": "application/json" });
  return { ok, status, headers, json: async () => body } as Response;
}

function emptyResponse(): Response {
  return { ok: true, status: 204, headers: new Headers() } as Response;
}

function browserCheckResponse(): Response {
  const headers = new Headers({ "content-type": "text/html; charset=utf-8" });
  return { ok: true, status: 200, headers } as Response;
}

const ARTIST_MBID = "10adbe5e-a2c0-4bf3-8249-2b4cbf6e6ca8";
const RELEASE_MBID = "a4864e94-6d75-4ade-bc93-0dabf3521453";
const RECORDING_MBID = "8f3471b5-7e6a-48da-86a9-c1c07a0f47ae";

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("fetchListenbrainzTop", () => {
  it("reads the top artists of a range", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        payload: {
          artists: [
            { artist_name: " Massive Attack ", artist_mbid: ARTIST_MBID, listen_count: 40 },
            { artist_name: "Burial", artist_mbid: "nope", listen_count: 12 },
          ],
        },
      }),
    );

    const result = await fetchListenbrainzTop("user", "artists", "this_week", "token");

    expect(result).toEqual({
      ok: true,
      cover: null,
      entries: [
        {
          name: "Massive Attack",
          artist: null,
          count: 40,
          url: `https://musicbrainz.org/artist/${ARTIST_MBID}`,
        },
        { name: "Burial", artist: null, count: 12, url: null },
      ],
    });
    const [url, init] = mockFetch.mock.calls[0] ?? [];
    expect(String(url)).toBe(
      "https://api.listenbrainz.org/1/stats/user/user/artists?range=this_week&count=8",
    );
    expect(init?.headers).toMatchObject({
      Authorization: "Token token",
      "User-Agent": API_USER_AGENT,
    });
    expect(pixelateImage).not.toHaveBeenCalled();
  });

  it("names the artist of an album and cuts the cover of the first", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        payload: {
          releases: [
            {
              release_name: "Mezzanine",
              artist_name: "Massive Attack",
              release_mbid: RELEASE_MBID,
              caa_release_mbid: RELEASE_MBID,
              caa_id: 42,
              listen_count: 20,
            },
            { release_name: "Untrue", artist_name: "", listen_count: 5 },
          ],
        },
      }),
    );

    const result = await fetchListenbrainzTop("user", "releases", "this_month");

    expect(result).toEqual({
      ok: true,
      cover: `https://coverartarchive.org/release/${RELEASE_MBID}/42-250.jpg`,
      entries: [
        {
          name: "Mezzanine",
          artist: "Massive Attack",
          count: 20,
          url: `https://musicbrainz.org/release/${RELEASE_MBID}`,
        },
        { name: "Untrue", artist: null, count: 5, url: null },
      ],
    });
    expect(pixelateImage).toHaveBeenCalledWith(
      `https://coverartarchive.org/release/${RELEASE_MBID}/42-250.jpg`,
      { width: 128, height: 128, format: "webp" },
    );
  });

  it("links a track to its recording and has no cover without a mapped release", async () => {
    mockFetch
      .mockResolvedValueOnce(
        jsonResponse({
          payload: {
            recordings: [
              {
                track_name: "Teardrop",
                artist_name: "Massive Attack",
                recording_mbid: RECORDING_MBID,
                listen_count: 9,
              },
            ],
          },
        }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ payload: { releases: [{ release_name: "Mezzanine", listen_count: 3 }] } }),
      );

    const tracks = await fetchListenbrainzTop("user", "recordings", "all_time");
    const albums = await fetchListenbrainzTop("user", "releases", "all_time");

    expect(tracks).toMatchObject({
      entries: [
        {
          name: "Teardrop",
          artist: "Massive Attack",
          url: `https://musicbrainz.org/recording/${RECORDING_MBID}`,
        },
      ],
    });
    expect(albums).toMatchObject({ ok: true, cover: null });
    expect(pixelateImage).toHaveBeenCalledWith(null, expect.anything());
  });

  it("drops rows without a name or a count and keeps eight", async () => {
    const rows = [
      { artist_name: "", listen_count: 9 },
      { artist_name: "No count" },
      { artist_name: "Zero", listen_count: 0 },
      ...Array.from({ length: 10 }, (_, index) => ({
        artist_name: `Artist ${index}`,
        listen_count: 10 - index,
      })),
    ];
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ payload: { artists: rows } }))
      .mockResolvedValueOnce(
        jsonResponse({ payload: { recordings: [{ artist_name: "No track", listen_count: 2 }] } }),
      );

    const artists = await fetchListenbrainzTop("user", "artists", "this_week");
    const tracks = await fetchListenbrainzTop("user", "recordings", "this_week");

    expect(artists.ok && artists.entries.map((entry) => entry.name)).toEqual(
      Array.from({ length: 8 }, (_, index) => `Artist ${index}`),
    );
    expect(tracks).toMatchObject({ ok: true, entries: [] });
  });

  it("reads a range that is not computed yet as empty", async () => {
    mockFetch.mockResolvedValueOnce(emptyResponse());

    await expect(fetchListenbrainzTop("user", "artists", "all_time")).resolves.toEqual({
      ok: true,
      entries: [],
      cover: null,
    });
  });

  it("reads a payload without the list as empty", async () => {
    mockFetch.mockResolvedValueOnce(jsonResponse({}));

    await expect(fetchListenbrainzTop("user", "artists", "this_week")).resolves.toMatchObject({
      ok: true,
      entries: [],
    });
  });

  it("hands on a refusal and the browser check", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({}, false, 429))
      .mockResolvedValueOnce(browserCheckResponse());

    await expect(fetchListenbrainzTop("user", "artists", "this_week")).resolves.toMatchObject({
      ok: false,
      status: 429,
    });
    await expect(fetchListenbrainzTop("user", "artists", "this_week")).resolves.toMatchObject({
      ok: false,
      status: 503,
    });
  });
});

describe("fetchListenbrainzActivity", () => {
  it("reads the listens per day from the first day with a listen", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        payload: {
          listening_activity: [
            { time_range: "Monday 30 November 2026", listen_count: 0 },
            { time_range: " Tuesday 1 December 2026 ", listen_count: 12 },
            { time_range: "Wednesday 2 December 2026", listen_count: 0 },
            { listen_count: -3 },
            { time_range: "Friday 4 December 2026" },
          ],
        },
      }),
    );

    const result = await fetchListenbrainzActivity("user", "this_week", "token");

    expect(result).toEqual({
      ok: true,
      points: [
        { label: "Tuesday 1 December 2026", count: 12 },
        { label: "Wednesday 2 December 2026", count: 0 },
        { label: "", count: 0 },
        { label: "Friday 4 December 2026", count: 0 },
      ],
    });
    expect(String(mockFetch.mock.calls[0]?.[0])).toBe(
      "https://api.listenbrainz.org/1/stats/user/user/listening-activity?range=this_week",
    );
  });

  it("keeps the last 31 points", async () => {
    mockFetch.mockResolvedValueOnce(
      jsonResponse({
        payload: {
          listening_activity: Array.from({ length: 40 }, (_, index) => ({
            time_range: `Day ${index}`,
            listen_count: index + 1,
          })),
        },
      }),
    );

    const result = await fetchListenbrainzActivity("user", "this_month");

    expect(result.ok && result.points).toHaveLength(31);
    expect(result.ok && result.points[0]).toEqual({ label: "Day 9", count: 10 });
  });

  it("is empty without a listen, a payload or a computed range", async () => {
    mockFetch
      .mockResolvedValueOnce(
        jsonResponse({ payload: { listening_activity: [{ time_range: "Day", listen_count: 0 }] } }),
      )
      .mockResolvedValueOnce(jsonResponse({}))
      .mockResolvedValueOnce(emptyResponse());

    for (let index = 0; index < 3; index += 1) {
      await expect(fetchListenbrainzActivity("user", "all_time")).resolves.toEqual({
        ok: true,
        points: [],
      });
    }
  });

  it("hands on a refusal and the browser check", async () => {
    mockFetch
      .mockResolvedValueOnce(jsonResponse({}, false, 500))
      .mockResolvedValueOnce(browserCheckResponse());

    await expect(fetchListenbrainzActivity("user", "this_week")).resolves.toMatchObject({
      ok: false,
      status: 500,
    });
    await expect(fetchListenbrainzActivity("user", "this_week")).resolves.toMatchObject({
      ok: false,
      status: 503,
    });
  });
});
