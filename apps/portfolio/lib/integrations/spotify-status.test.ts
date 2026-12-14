// @vitest-environment node
import { beforeEach, vi } from "vitest";

const { getAccessToken, getCurrentlyPlaying, clearAccessTokenCache } = vi.hoisted(() => ({
  getAccessToken: vi.fn(async () => "access"),
  getCurrentlyPlaying: vi.fn(),
  clearAccessTokenCache: vi.fn(),
}));

vi.mock("@httpjpg/spotify", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@httpjpg/spotify")>()),
  getAccessToken,
  getCurrentlyPlaying,
  clearAccessTokenCache,
}));

vi.mock("./pixelate", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./pixelate")>()),
  pixelateImage: vi.fn(async (source: string | null | undefined) =>
    source ? `pixel:${source}` : null,
  ),
}));

import { SpotifyForbiddenError, SpotifyUnauthorizedError } from "@httpjpg/spotify";

import { pixelateImage } from "./pixelate";
import { fetchSpotifyStatus } from "./spotify-status";

const TRACK = {
  title: "Teardrop",
  artist: "Massive Attack",
  artwork: "https://i.scdn.co/image/cover",
  isPlaying: true,
  trackUrl: "https://open.spotify.com/track/1",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("fetchSpotifyStatus", () => {
  it("reads the track that is on with a pixelated cover", async () => {
    getCurrentlyPlaying.mockResolvedValueOnce(TRACK);

    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toEqual({
      ok: true,
      track: {
        title: "Teardrop",
        artist: "Massive Attack",
        image: "pixel:https://i.scdn.co/image/cover",
        url: "https://open.spotify.com/track/1",
        isPlaying: true,
      },
    });
    expect(getAccessToken).toHaveBeenCalledWith("id", "secret", "refresh");
    expect(getCurrentlyPlaying).toHaveBeenCalledWith("access");
    expect(pixelateImage).toHaveBeenCalledWith("https://i.scdn.co/image/cover", {
      width: 12,
      height: 12,
    });
  });

  it("keeps a paused track without a link or a cover", async () => {
    getCurrentlyPlaying.mockResolvedValueOnce({
      title: "Angel",
      artist: "Massive Attack",
      artwork: "",
      isPlaying: false,
    });

    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toEqual({
      ok: true,
      track: { title: "Angel", artist: "Massive Attack", image: null, url: null, isPlaying: false },
    });
  });

  it("has no track while nothing is on", async () => {
    getCurrentlyPlaying.mockResolvedValueOnce(null);

    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toEqual({
      ok: true,
      track: null,
    });
    expect(pixelateImage).not.toHaveBeenCalled();
  });

  it("asks for a new token once when Spotify refuses the cached one", async () => {
    getCurrentlyPlaying
      .mockRejectedValueOnce(new SpotifyUnauthorizedError())
      .mockResolvedValueOnce(TRACK);

    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toMatchObject({
      ok: true,
      track: { title: "Teardrop" },
    });
    expect(clearAccessTokenCache).toHaveBeenCalledOnce();
    expect(getAccessToken).toHaveBeenCalledTimes(2);
  });

  it("answers a missing premium account as a 403", async () => {
    getCurrentlyPlaying.mockRejectedValueOnce(new SpotifyForbiddenError());

    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toMatchObject({
      ok: false,
      status: 403,
    });
    expect(clearAccessTokenCache).not.toHaveBeenCalled();
  });

  it("answers any other failure as a 502", async () => {
    getAccessToken.mockRejectedValueOnce(new Error("Failed to get access token: Bad Request"));
    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toEqual({
      ok: false,
      status: 502,
      message: "Failed to get access token: Bad Request",
    });

    getCurrentlyPlaying.mockRejectedValueOnce("boom");
    await expect(fetchSpotifyStatus("id", "secret", "refresh")).resolves.toEqual({
      ok: false,
      status: 502,
      message: "Spotify request failed.",
    });
  });
});
