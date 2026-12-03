import { fetchWithTimeout, type HttpFailure, readJson } from "./http";

export interface WakatimeWeek {
  /** Seconds coded in the last seven days. */
  totalSeconds: number;
  topLanguage: string | null;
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

export interface WakatimeDay {
  date: string;
  seconds: number;
}

export type WakatimeDaysResult = { ok: true; days: WakatimeDay[] } | HttpFailure;

interface WakatimeSummariesResponse {
  data?: Array<{ grand_total?: { total_seconds?: number }; range?: { date?: string } }>;
}

const API_URL = "https://wakatime.com/api/v1/users/current/stats/last_7_days";
const SUMMARIES_URL = "https://wakatime.com/api/v1/users/current/summaries?range=last_7_days";
const HINT =
  "Check WAKATIME_API_KEY: it needs your OAuth token (waka_tok_…) from wakatime.com/oauth, an API key can only write.";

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
      Authorization: `Bearer ${apiKey}`,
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

export function parseWakatimeDays(body: WakatimeSummariesResponse): WakatimeDay[] | null {
  if (!Array.isArray(body.data)) {
    return null;
  }
  return body.data.flatMap((day) => {
    const date = day.range?.date;
    const seconds = day.grand_total?.total_seconds;
    return date && typeof seconds === "number" && Number.isFinite(seconds)
      ? [{ date, seconds }]
      : [];
  });
}

export async function fetchWakatimeDays(apiKey: string): Promise<WakatimeDaysResult> {
  const result = await fetchWithTimeout(SUMMARIES_URL, {
    label: "WakaTime",
    hint: HINT,
    headers: { Accept: "application/json", Authorization: `Bearer ${apiKey}` },
  });
  if (!result.ok) {
    return result;
  }
  const body = await readJson<WakatimeSummariesResponse>(result.response, "WakaTime");
  if (!body.ok) {
    return body;
  }
  const days = parseWakatimeDays(body.data ?? {});
  return days
    ? { ok: true, days }
    : { ok: false, status: 502, message: "Unexpected response from WakaTime summaries." };
}

/** `87180` → `24h 13m`, `540` → `9m`. */
export function formatCodingTime(seconds: number): string {
  const minutes = Math.floor(Math.max(seconds, 0) / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}
