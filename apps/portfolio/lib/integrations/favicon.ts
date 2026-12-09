import { decodeEntities } from "./html";
import { isHttpUrl, readLimited, safeFetch } from "./safe-fetch";

interface FaviconAsset {
  ok: true;
  body: Uint8Array<ArrayBuffer>;
  contentType: string;
  source: string;
}

export type FaviconResult = FaviconAsset | { ok: false; status: number; message: string };

interface IconCandidate {
  href: string;
  rel: string;
  sizes: string;
}

const FAVICON_BUDGET_MS = 8000;
const MAX_HTML_BYTES = 256 * 1024;
const MAX_ICON_BYTES = 512 * 1024;
const MAX_CANDIDATES = 6;

const ICON_REL_TOKENS = ["icon", "apple-touch-icon", "apple-touch-icon-precomposed"];

const REL_BLOCKLIST = ["mask-icon", "fluid-icon"];

const MAGIC_CONTENT_TYPES: { type: string; match: (bytes: Uint8Array) => boolean }[] = [
  {
    type: "image/png",
    match: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    type: "image/x-icon",
    match: (b) =>
      b[0] === 0x00 && b[1] === 0x00 && (b[2] === 0x01 || b[2] === 0x02) && b[3] === 0x00,
  },
  {
    type: "image/gif",
    match: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38,
  },
  { type: "image/jpeg", match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { type: "image/bmp", match: (b) => b[0] === 0x42 && b[1] === 0x4d },
  {
    type: "image/webp",
    match: (b) =>
      b[0] === 0x52 &&
      b[1] === 0x49 &&
      b[2] === 0x46 &&
      b[3] === 0x46 &&
      b[8] === 0x57 &&
      b[9] === 0x45,
  },
];

export function sniffContentType(bytes: Uint8Array): string | null {
  if (bytes.byteLength < 4) {
    return null;
  }

  for (const { type, match } of MAGIC_CONTENT_TYPES) {
    if (match(bytes)) {
      return type;
    }
  }

  const head = new TextDecoder().decode(bytes.subarray(0, 256)).trimStart().toLowerCase();
  if (head.startsWith("<svg") || (head.startsWith("<?xml") && head.includes("<svg"))) {
    return "image/svg+xml";
  }
  return null;
}

function readAttribute(tag: string, name: string): string {
  const match = tag.match(
    new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'\`=<>]+))`, "i"),
  );
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? "").trim();
}

function isIconRel(rel: string): boolean {
  const tokens = rel.split(/\s+/).filter(Boolean);
  if (tokens.length === 0 || tokens.some((token) => REL_BLOCKLIST.includes(token))) {
    return false;
  }
  return tokens.some((token) => ICON_REL_TOKENS.includes(token));
}

export function extractIconCandidates(html: string): IconCandidate[] {
  const head = html.split(/<\/head>/i)[0];
  const candidates: IconCandidate[] = [];

  for (const tag of head.match(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) ?? []) {
    const rel = readAttribute(tag, "rel").toLowerCase();
    const href = readAttribute(tag, "href");
    if (!href || !isIconRel(rel)) {
      continue;
    }
    candidates.push({
      href: decodeEntities(href),
      rel,
      sizes: readAttribute(tag, "sizes").toLowerCase(),
    });
  }

  return candidates;
}

function parseSize(sizes: string): number {
  if (sizes === "any") {
    return Number.MAX_SAFE_INTEGER;
  }
  const parsed = sizes
    .split(/\s+/)
    .map((entry) => Number.parseInt(entry.split("x")[0], 10))
    .filter((value) => !Number.isNaN(value));
  return parsed.length > 0 ? Math.max(...parsed) : 0;
}

function rankCandidates(candidates: IconCandidate[], size: number): IconCandidate[] {
  return [...candidates].sort((a, b) => {
    const aSize = parseSize(a.sizes);
    const bSize = parseSize(b.sizes);
    const aCovers = aSize >= size;
    const bCovers = bSize >= size;
    if (aCovers !== bCovers) {
      return aCovers ? -1 : 1;
    }
    if (aSize !== bSize) {
      return aCovers ? aSize - bSize : bSize - aSize;
    }
    const aTouch = a.rel.startsWith("apple-touch-icon");
    const bTouch = b.rel.startsWith("apple-touch-icon");
    return aTouch === bTouch ? 0 : aTouch ? 1 : -1;
  });
}

export function fallbackIconUrls(pageUrl: URL): string[] {
  const urls = [new URL("/favicon.ico", pageUrl).href];
  const directory = pageUrl.pathname.replace(/[^/]*$/, "");
  if (directory && directory !== "/") {
    urls.unshift(new URL(`${directory}favicon.ico`, pageUrl).href);
  }
  return urls;
}

function decodeDataUrl(href: string): FaviconAsset | null {
  const match = href.match(/^data:([^;,]+)?(;base64)?,(.*)$/i);
  if (!match) {
    return null;
  }
  const [, declaredType, base64, data] = match;
  try {
    const bytes = base64
      ? Uint8Array.from(Buffer.from(data, "base64"))
      : new TextEncoder().encode(decodeURIComponent(data));
    const contentType = sniffContentType(bytes) ?? declaredType;
    if (!contentType?.startsWith("image/")) {
      return null;
    }
    return { ok: true, body: bytes, contentType, source: "data:" };
  } catch {
    return null;
  }
}

async function fetchIcon(iconUrl: string, deadline: number): Promise<FaviconAsset | null> {
  if (iconUrl.startsWith("data:")) {
    return decodeDataUrl(iconUrl);
  }

  const url = isHttpUrl(iconUrl);
  if (!url) {
    return null;
  }

  const response = await safeFetch(url, "image/*,*/*;q=0.8", deadline);
  if (!response?.ok) {
    return null;
  }

  const body = await readLimited(response, MAX_ICON_BYTES);
  if (!body) {
    return null;
  }

  const contentType = sniffContentType(body);
  if (!contentType) {
    return null;
  }

  return { ok: true, body, contentType, source: url.href };
}

async function readHtmlHead(response: Response): Promise<string | null> {
  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = await readLimited(response, MAX_HTML_BYTES);
    return bytes ? new TextDecoder().decode(bytes) : null;
  }

  const decoder = new TextDecoder();
  let html = "";
  let read = 0;

  try {
    while (read < MAX_HTML_BYTES) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      read += value.byteLength;
      html += decoder.decode(value, { stream: true });
      if (/<\/head>/i.test(html)) {
        break;
      }
    }
  } catch {
    return html || null;
  } finally {
    await reader.cancel().catch(() => {});
  }

  return html || null;
}

async function fetchPageIconHrefs(pageUrl: URL, size: number, deadline: number): Promise<string[]> {
  const response = await safeFetch(pageUrl, "text/html,application/xhtml+xml", deadline);
  if (!response?.ok) {
    return [];
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("html") && contentType !== "") {
    return [];
  }

  const html = await readHtmlHead(response);
  if (!html) {
    return [];
  }

  const base = isHttpUrl(response.url) ?? pageUrl;

  return rankCandidates(extractIconCandidates(html), size)
    .map((candidate) => {
      if (candidate.href.startsWith("data:")) {
        return candidate.href;
      }
      try {
        return new URL(candidate.href, base).href;
      } catch {
        return null;
      }
    })
    .filter((href): href is string => href !== null);
}

export async function fetchFavicon(rawUrl: string, size = 16): Promise<FaviconResult> {
  const pageUrl = isHttpUrl(rawUrl);
  if (!pageUrl) {
    return { ok: false, status: 400, message: "Unsupported favicon URL." };
  }

  const deadline = Date.now() + FAVICON_BUDGET_MS;
  const declared = await fetchPageIconHrefs(pageUrl, size, deadline);
  const candidates = [...new Set([...declared, ...fallbackIconUrls(pageUrl)])].slice(
    0,
    MAX_CANDIDATES,
  );

  for (const candidate of candidates) {
    if (Date.now() >= deadline) {
      break;
    }
    const asset = await fetchIcon(candidate, deadline);
    if (asset) {
      return asset;
    }
  }

  return { ok: false, status: 404, message: "No favicon found." };
}
