import { fetchWithTimeout, readJson } from "./http";
import { PIXEL_GRID, pixelateEach } from "./pixelate";

export interface LastfmTrack {
  title: string;
  artist: string;
  album: string | null;
  url: string;
  image: string | null;
  nowPlaying: boolean;
  loved: boolean;
  scrobbledAt: string | null;
  /** MusicBrainz recording, from ListenBrainz. */
  mbid?: string | null;
}

export interface LastfmScrobbles {
  tracks: LastfmTrack[];
  total: number | null;
  /** All-time plays of the first track, where the source knows them. */
  playCount?: number | null;
  source?: "lastfm" | "listenbrainz";
}

export type LastfmFetchResult =
  | ({ ok: true } & LastfmScrobbles)
  | { ok: false; status: number; message: string };

interface LastfmImage {
  size?: string;
  "#text"?: string;
}

interface LastfmRecentTrack {
  name?: string;
  url?: string;
  loved?: string;
  artist?: { name?: string; "#text"?: string };
  album?: { "#text"?: string };
  image?: LastfmImage[];
  date?: { uts?: string };
  "@attr"?: { nowplaying?: string };
}

interface LastfmRecentTracksResponse {
  error?: number;
  message?: string;
  recenttracks?: {
    track?: LastfmRecentTrack[] | LastfmRecentTrack;
    "@attr"?: { total?: string };
  };
}

const DEFAULT_LIMIT = 4;
const API_URL = "https://ws.audioscrobbler.com/2.0/";

const PLACEHOLDER_IMAGE = "2a96cbd8b46e442fc41c2b86b821562f";

const IMAGE_SIZES = ["extralarge", "large", "medium", "small"] as const;

const LASTFM_USERNAME = /^[A-Za-z][\w-]{1,14}$/;

const HINT = "Check LASTFM_API_KEY, the Last.fm username, and that recent listening is not hidden.";

// Last.fm answers several of these with the same 403, so only the code tells them apart.
const ERROR_HINTS: Record<number, string> = {
  6: "Check lastfm_username in the Storyblok config story.",
  10: "Check LASTFM_API_KEY.",
  17: "The profile hides its recent listening: turn that off in Last.fm's privacy settings.",
  26: "Last.fm suspended the API key: create a new one for LASTFM_API_KEY.",
  29: "Last.fm rate-limits the API key.",
};

export function isLastfmUsername(value: unknown): value is string {
  return typeof value === "string" && LASTFM_USERNAME.test(value);
}

function pickImage(images: LastfmImage[] | undefined): string | null {
  for (const size of IMAGE_SIZES) {
    const url = images?.find((image) => image.size === size)?.["#text"]?.trim();
    if (url && !url.includes(PLACEHOLDER_IMAGE)) {
      return url;
    }
  }
  return null;
}

function describeError(code: number, message: string | undefined): string {
  const hint = ERROR_HINTS[code];
  return `Last.fm error ${code}: ${message ?? "unknown"}.${hint ? ` ${hint}` : ""}`;
}

async function readErrorBody(response: Response): Promise<string | null> {
  const body = (await response.json()) as LastfmRecentTracksResponse | null;
  return typeof body?.error === "number" ? describeError(body.error, body.message) : null;
}

function toIso(uts: string | undefined): string | null {
  const seconds = uts ? Number.parseInt(uts, 10) : Number.NaN;
  return Number.isFinite(seconds) ? new Date(seconds * 1000).toISOString() : null;
}

export function parseRecentTracks(
  body: LastfmRecentTracksResponse,
  limit = DEFAULT_LIMIT,
): LastfmScrobbles {
  const raw = body.recenttracks?.track;
  const items = Array.isArray(raw) ? raw : raw ? [raw] : [];
  const totalText = body.recenttracks?.["@attr"]?.total;
  const total = totalText ? Number.parseInt(totalText, 10) : Number.NaN;

  const tracks: LastfmTrack[] = [];
  for (const item of items) {
    const title = item.name?.trim();
    const artist = (item.artist?.name ?? item.artist?.["#text"])?.trim();
    if (!title || !artist) {
      continue;
    }
    tracks.push({
      title,
      artist,
      album: item.album?.["#text"]?.trim() || null,
      url: item.url || "https://www.last.fm",
      image: pickImage(item.image),
      nowPlaying: item["@attr"]?.nowplaying === "true",
      loved: item.loved === "1",
      scrobbledAt: toIso(item.date?.uts),
    });
  }

  return {
    tracks: limit > 0 ? tracks.slice(0, limit) : [],
    total: Number.isFinite(total) ? total : null,
  };
}

export async function fetchLastfmScrobbles(
  username: string,
  apiKey: string,
  limit = DEFAULT_LIMIT,
): Promise<LastfmFetchResult> {
  const params = new URLSearchParams({
    method: "user.getrecenttracks",
    user: username,
    api_key: apiKey,
    format: "json",
    extended: "1",
    limit: String(Math.max(1, limit)),
  });

  const result = await fetchWithTimeout(`${API_URL}?${params}`, {
    label: "Last.fm",
    hint: HINT,
    describeError: readErrorBody,
    headers: { Accept: "application/json" },
  });
  if (!result.ok) {
    return result;
  }

  const body = await readJson<LastfmRecentTracksResponse>(result.response, "Last.fm");
  if (!body.ok) {
    return body;
  }
  if (body.data?.error) {
    return {
      ok: false,
      status: 502,
      message: describeError(body.data.error, body.data.message),
    };
  }

  const { tracks, total } = parseRecentTracks(body.data ?? {}, limit);
  return {
    ok: true,
    total,
    tracks: await pixelateEach(tracks, "image", {
      width: PIXEL_GRID.thumb,
      height: PIXEL_GRID.thumb,
    }),
  };
}
