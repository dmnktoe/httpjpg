import { fetchWithTimeout, type HttpFailure } from "./http";
import { LISTENBRAINZ_API_URL, listenbrainzHeaders, readListenbrainzJson } from "./listenbrainz";
import { pixelateImage } from "./pixelate";

export const CHART_RANGES = ["this_week", "this_month", "all_time"] as const;
export type ChartRange = (typeof CHART_RANGES)[number];

export const CHART_KINDS = ["artists", "releases", "recordings"] as const;
export type ChartKind = (typeof CHART_KINDS)[number];

export interface ListenbrainzChartEntry {
  name: string;
  artist: string | null;
  count: number;
  url: string | null;
}

export interface ListenbrainzActivityPoint {
  label: string;
  count: number;
}

export interface ListenbrainzChart {
  artists: ListenbrainzChartEntry[];
  releases: ListenbrainzChartEntry[];
  recordings: ListenbrainzChartEntry[];
  activity: ListenbrainzActivityPoint[];
  cover: string | null;
}

export interface ListenbrainzCharts {
  week: ListenbrainzChart;
  month: ListenbrainzChart;
  allTime: ListenbrainzChart;
}

export type ListenbrainzTopResult =
  | { ok: true; entries: ListenbrainzChartEntry[]; cover: string | null }
  | HttpFailure;

export type ListenbrainzActivityResult =
  | { ok: true; points: ListenbrainzActivityPoint[] }
  | HttpFailure;

interface ListenbrainzStatRow {
  artist_name?: string;
  artist_mbid?: string;
  release_name?: string;
  release_mbid?: string;
  track_name?: string;
  recording_mbid?: string;
  listen_count?: number;
  caa_id?: number;
  caa_release_mbid?: string;
}

interface ListenbrainzTopResponse {
  payload?: Partial<Record<ChartKind, ListenbrainzStatRow[]>>;
}

interface ListenbrainzActivityResponse {
  payload?: { listening_activity?: { time_range?: string; listen_count?: number }[] };
}

export async function fetchListenbrainzTop(
  username: string,
  kind: ChartKind,
  range: ChartRange,
  token?: string,
): Promise<ListenbrainzTopResult> {
  const result = await requestStats(username, `${kind}?range=${range}&count=${CHART_SIZE}`, token);
  if (!result.ok) {
    return result;
  }
  if (result.response.status === 204) {
    return { ok: true, entries: [], cover: null };
  }
  const body = await readListenbrainzJson<ListenbrainzTopResponse>(
    result.response,
    `${kind} stats`,
  );
  if (!body.ok) {
    return body;
  }

  const rows = body.data?.payload?.[kind] ?? [];
  const entries = rows
    .map((row) => toEntry(row, kind))
    .filter((entry): entry is ListenbrainzChartEntry => entry !== null)
    .slice(0, CHART_SIZE);
  const cover =
    kind === "releases"
      ? await pixelateImage(coverUrl(rows[0]), {
          width: COVER_PX,
          height: COVER_PX,
          format: "webp",
        })
      : null;
  return { ok: true, entries, cover };
}

export async function fetchListenbrainzActivity(
  username: string,
  range: ChartRange,
  token?: string,
): Promise<ListenbrainzActivityResult> {
  const result = await requestStats(username, `listening-activity?range=${range}`, token);
  if (!result.ok) {
    return result;
  }
  if (result.response.status === 204) {
    return { ok: true, points: [] };
  }
  const body = await readListenbrainzJson<ListenbrainzActivityResponse>(
    result.response,
    "listening activity",
  );
  if (!body.ok) {
    return body;
  }

  const points = (body.data?.payload?.listening_activity ?? []).map((point) => ({
    label: point.time_range?.trim() ?? "",
    count: typeof point.listen_count === "number" ? Math.max(0, point.listen_count) : 0,
  }));
  const first = points.findIndex((point) => point.count > 0);
  return { ok: true, points: first < 0 ? [] : points.slice(first).slice(-ACTIVITY_POINTS) };
}

function requestStats(username: string, path: string, token: string | undefined) {
  return fetchWithTimeout(
    `${LISTENBRAINZ_API_URL}/stats/user/${encodeURIComponent(username)}/${path}`,
    { label: "ListenBrainz", headers: listenbrainzHeaders(token), timeoutMs: 10_000 },
  );
}

function toEntry(row: ListenbrainzStatRow, kind: ChartKind): ListenbrainzChartEntry | null {
  const count = row.listen_count;
  if (typeof count !== "number" || count <= 0) {
    return null;
  }
  const artist = row.artist_name?.trim() || null;
  if (kind === "artists") {
    return artist
      ? { name: artist, artist: null, count, url: entityUrl("artist", row.artist_mbid) }
      : null;
  }
  const name = (kind === "releases" ? row.release_name : row.track_name)?.trim();
  if (!name) {
    return null;
  }
  const url =
    kind === "releases"
      ? entityUrl("release", row.release_mbid)
      : entityUrl("recording", row.recording_mbid);
  return { name, artist, count, url };
}

function entityUrl(entity: string, mbid: string | undefined): string | null {
  return mbid && MBID.test(mbid) ? `https://musicbrainz.org/${entity}/${mbid}` : null;
}

function coverUrl(row: ListenbrainzStatRow | undefined): string | null {
  return row?.caa_release_mbid && row.caa_id && MBID.test(row.caa_release_mbid)
    ? `https://coverartarchive.org/release/${row.caa_release_mbid}/${row.caa_id}-250.jpg`
    : null;
}

const CHART_SIZE = 8;
const COVER_PX = 128;
const ACTIVITY_POINTS = 31;
const MBID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
