import { fetchWithTimeout, type HttpFailure, readJson } from "./http";

export interface UmamiConfig {
  /** The instance's API root, e.g. `https://analytics.example.com/api`. */
  apiUrl: string;
  websiteId: string;
  username: string;
  password: string;
}

export interface VisitorCount {
  /** Unique visitors since the website was added to Umami. */
  visitors: number;
  pageviews: number;
  /** Visitors in the last few minutes, or `null` when Umami did not say. */
  online: number | null;
}

export type VisitorFetchResult = ({ ok: true } & VisitorCount) | HttpFailure;

/** Umami 2 sends `{ value, prev }`, Umami 3 a bare number. */
type UmamiMetric = number | { value?: number } | undefined;

interface UmamiStatsResponse {
  visitors?: UmamiMetric;
  pageviews?: UmamiMetric;
}

/** Older instances answer `{ x }` or `[{ x }]`, newer ones `{ visitors }`. */
type UmamiActiveResponse = { visitors?: number; x?: number } | Array<{ x?: number }>;

const HINT = "Check UMAMI_API_USERNAME, UMAMI_API_PASSWORD and that the user can see the website.";

const WEBSITE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUmamiWebsiteId(value: unknown): value is string {
  return typeof value === "string" && WEBSITE_ID.test(value);
}

/** The API root: `UMAMI_API_URL`, or `/api` next to the tracking script. */
export function umamiApiUrl(override: string | undefined, scriptSrc: string): string | null {
  if (override) {
    return override.replace(/\/+$/, "");
  }
  try {
    return `${new URL(scriptSrc).origin}/api`;
  } catch {
    return null;
  }
}

export function parseUmamiStats(body: UmamiStatsResponse): Omit<VisitorCount, "online"> | null {
  const visitors = metric(body.visitors);
  const pageviews = metric(body.pageviews);
  return visitors === null || pageviews === null ? null : { visitors, pageviews };
}

export function parseUmamiActive(body: UmamiActiveResponse | null): number | null {
  const value = Array.isArray(body) ? body[0]?.x : (body?.visitors ?? body?.x);
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function fetchVisitorCount(
  config: UmamiConfig,
  now: number = Date.now(),
): Promise<VisitorFetchResult> {
  const login = await fetchWithTimeout(`${config.apiUrl}/auth/login`, {
    label: "Umami",
    hint: HINT,
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ username: config.username, password: config.password }),
  });
  if (!login.ok) {
    return login;
  }
  const session = await readJson<{ token?: string }>(login.response, "Umami");
  if (!session.ok) {
    return session;
  }
  const token = session.data?.token;
  if (!token) {
    return { ok: false, status: 502, message: "Umami answered the login without a token." };
  }

  const website = `${config.apiUrl}/websites/${encodeURIComponent(config.websiteId)}`;
  const authorized = { Accept: "application/json", Authorization: `Bearer ${token}` };
  const [statsResult, activeResult] = await Promise.all([
    fetchWithTimeout(`${website}/stats?startAt=0&endAt=${now}`, {
      label: "Umami",
      hint: HINT,
      headers: authorized,
    }),
    fetchWithTimeout(`${website}/active`, { label: "Umami", headers: authorized }),
  ]);
  if (!statsResult.ok) {
    return statsResult;
  }

  const stats = await readJson<UmamiStatsResponse>(statsResult.response, "Umami");
  if (!stats.ok) {
    return stats;
  }
  const counts = parseUmamiStats(stats.data ?? {});
  if (!counts) {
    return { ok: false, status: 502, message: "Malformed Umami stats." };
  }

  // Who is online is a nicety: the counter stands without it.
  const active = activeResult.ok
    ? await readJson<UmamiActiveResponse>(activeResult.response, "Umami")
    : null;
  return { ok: true, ...counts, online: active?.ok ? parseUmamiActive(active.data) : null };
}

function metric(value: UmamiMetric): number | null {
  const number = typeof value === "number" ? value : value?.value;
  return typeof number === "number" && Number.isFinite(number) ? number : null;
}
