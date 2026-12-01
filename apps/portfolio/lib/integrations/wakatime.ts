import { fetchWithTimeout, type HttpFailure, readJson } from "./http";

export interface WakatimeWeek {
  /** Seconds coded in the last seven days. */
  totalSeconds: number;
  /** The language with the most time, or `null` when WakaTime names none. */
  topLanguage: string | null;
  /** The public profile, when WakaTime names the user. */
  profileUrl: string | null;
}

export type WakatimeFetchResult = ({ ok: true } & WakatimeWeek) | HttpFailure;

interface WakatimeLanguage {
  name?: string;
  total_seconds?: number;
}

interface WakatimeStatsResponse {
  data?: {
    username?: string | null;
    total_seconds?: number;
    languages?: WakatimeLanguage[];
    is_up_to_date?: boolean;
  };
}

const API_URL = "https://wakatime.com/api/v1/users/current/stats/last_7_days";
const HINT = "Check WAKATIME_API_KEY.";

/** Ignored "languages" that would otherwise top a week of editing config files. */
const NOT_A_LANGUAGE = new Set(["Other", "Text", "Markdown", "JSON", "YAML"]);

export function parseWakatimeStats(body: WakatimeStatsResponse): WakatimeWeek | null {
  const data = body.data;
  if (typeof data?.total_seconds !== "number" || !Number.isFinite(data.total_seconds)) {
    return null;
  }
  const language = (data.languages ?? [])
    .filter((entry) => entry.name && !NOT_A_LANGUAGE.has(entry.name))
    .sort((a, b) => (b.total_seconds ?? 0) - (a.total_seconds ?? 0))[0];
  const username = data.username?.trim();
  return {
    totalSeconds: data.total_seconds,
    topLanguage: language?.name ?? null,
    profileUrl: username ? `https://wakatime.com/@${encodeURIComponent(username)}` : null,
  };
}

export async function fetchWakatimeWeek(apiKey: string): Promise<WakatimeFetchResult> {
  const result = await fetchWithTimeout(API_URL, {
    label: "WakaTime",
    hint: HINT,
    headers: {
      Accept: "application/json",
      Authorization: `Basic ${Buffer.from(apiKey).toString("base64")}`,
    },
  });
  if (!result.ok) {
    return result;
  }

  const body = await readJson<WakatimeStatsResponse>(result.response, "WakaTime");
  if (!body.ok) {
    return body;
  }

  // WakaTime answers 202 with no totals while it still adds the week up.
  const week = parseWakatimeStats(body.data ?? {});
  return week
    ? { ok: true, ...week }
    : { ok: false, status: 503, message: "WakaTime has not added up the week yet." };
}

/** `87180` → `24h 13m`, `540` → `9m`. */
export function formatCodingTime(seconds: number): string {
  const minutes = Math.floor(Math.max(seconds, 0) / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
