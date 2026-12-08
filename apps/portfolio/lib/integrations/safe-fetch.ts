import { lookup } from "node:dns/promises";

const FETCH_TIMEOUT_MS = 5000;
const MAX_REDIRECTS = 3;
const USER_AGENT = "Mozilla/5.0 (compatible; httpjpg-favicon/1.0; +https://httpjpg.com)";

export function isHttpUrl(value: string): URL | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  if (url.username || url.password) {
    return null;
  }
  return url;
}

export function isPrivateAddress(address: string): boolean {
  const ip = address.startsWith("::ffff:") ? address.slice(7) : address;

  if (ip.includes(".")) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && (b === 168 || b === 0)) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  const ipv6 = ip.toLowerCase();
  if (ipv6 === "::" || ipv6 === "::1") return true;
  if (ipv6.startsWith("fc") || ipv6.startsWith("fd")) return true;
  if (
    ipv6.startsWith("fe8") ||
    ipv6.startsWith("fe9") ||
    ipv6.startsWith("fea") ||
    ipv6.startsWith("feb")
  ) {
    return true;
  }
  return false;
}

async function isPublicHost(hostname: string): Promise<boolean> {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) {
    return false;
  }
  try {
    const addresses = await lookup(host, { all: true });
    return addresses.length > 0 && addresses.every(({ address }) => !isPrivateAddress(address));
  } catch {
    return false;
  }
}

export async function safeFetch(
  target: URL,
  accept: string,
  deadline: number,
): Promise<Response | null> {
  let url = target;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const remaining = Math.min(deadline - Date.now(), FETCH_TIMEOUT_MS);
    if (remaining <= 0 || !(await isPublicHost(url.hostname))) {
      return null;
    }

    let response: Response;
    try {
      response = await fetch(url, {
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(remaining),
        headers: { Accept: accept, "User-Agent": USER_AGENT },
      });
    } catch {
      return null;
    }

    if (response.status < 300 || response.status > 399) {
      return response;
    }

    const location = response.headers.get("location");
    if (!location) {
      return response;
    }
    const next = isHttpUrl(new URL(location, url).href);
    if (!next) {
      return null;
    }
    url = next;
  }

  return null;
}

export async function readLimited(
  response: Response,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer> | null> {
  const declared = Number(response.headers.get("content-length"));
  if (!Number.isNaN(declared) && declared > maxBytes) {
    return null;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    const body = new Uint8Array(await response.arrayBuffer());
    return body.byteLength > maxBytes ? null : body;
  }

  const chunks: Uint8Array[] = [];
  let read = 0;
  try {
    while (read <= maxBytes) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      read += value.byteLength;
      if (read > maxBytes) {
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  } finally {
    await reader.cancel().catch(() => {});
  }

  const body = new Uint8Array(read);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}
