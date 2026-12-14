import {
  clearAccessTokenCache,
  getAccessToken,
  getCurrentlyPlaying,
  SpotifyForbiddenError,
  SpotifyUnauthorizedError,
} from "@httpjpg/spotify";

import type { HttpFailure } from "./http";
import { PIXEL_GRID, pixelateImage } from "./pixelate";

export interface SpotifyTrackStatus {
  title: string;
  artist: string;
  image: string | null;
  url: string | null;
  isPlaying: boolean;
}

export type SpotifyStatusResult = { ok: true; track: SpotifyTrackStatus | null } | HttpFailure;

export async function fetchSpotifyStatus(
  clientId: string,
  clientSecret: string,
  refreshToken: string,
): Promise<SpotifyStatusResult> {
  try {
    const track = await currentTrack(clientId, clientSecret, refreshToken);
    if (!track) {
      return { ok: true, track: null };
    }
    return {
      ok: true,
      track: {
        title: track.title,
        artist: track.artist,
        image: await pixelateImage(track.artwork, {
          width: PIXEL_GRID.thumb,
          height: PIXEL_GRID.thumb,
        }),
        url: track.trackUrl ?? null,
        isPlaying: track.isPlaying,
      },
    };
  } catch (error) {
    return {
      ok: false,
      status: error instanceof SpotifyForbiddenError ? 403 : 502,
      message: error instanceof Error ? error.message : "Spotify request failed.",
    };
  }
}

async function currentTrack(clientId: string, clientSecret: string, refreshToken: string) {
  try {
    return await getCurrentlyPlaying(await getAccessToken(clientId, clientSecret, refreshToken));
  } catch (error) {
    if (!(error instanceof SpotifyUnauthorizedError)) {
      throw error;
    }
    clearAccessTokenCache();
    return getCurrentlyPlaying(await getAccessToken(clientId, clientSecret, refreshToken));
  }
}
