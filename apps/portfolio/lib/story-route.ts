import { splitLocaleSlug } from "./locale";

export const APP_PAGE_ROUTES = ["feed", "feed/upload", "cookie-policy"] as const;

export const REWRITTEN_ROUTES = ["draft", "exit-draft"] as const;

const RESERVED_PREFIXES = ["_next", "__nextjs", ".well-known"] as const;

export function storySlugForPath(pathname: string): string | null {
  const segments = pathname.split("/").filter(Boolean);
  const [first] = segments;
  if (!first) {
    return null;
  }
  if ((RESERVED_PREFIXES as readonly string[]).includes(first)) {
    return null;
  }
  if (first === "api" && segments.length > 1) {
    return null;
  }
  if (isOwnRoute(segments.join("/"))) {
    return null;
  }
  let decoded: string[];
  try {
    decoded = segments.map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }
  return splitLocaleSlug(decoded).slug || null;
}

export function lowerCasePath(pathname: string): string | null {
  let segments: string[];
  try {
    segments = pathname.split("/").map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }
  if (segments.every((segment) => segment === segment.toLowerCase())) {
    return null;
  }
  return segments.map((segment) => encodeURIComponent(segment.toLowerCase())).join("/");
}

function isOwnRoute(path: string): boolean {
  return (
    (APP_PAGE_ROUTES as readonly string[]).includes(path) ||
    (REWRITTEN_ROUTES as readonly string[]).includes(path)
  );
}
