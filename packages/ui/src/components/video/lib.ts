const YOUTUBE_ID = /^[\w-]{11}$/;
const YOUTUBE_QUERY = /[?&]v=([\w-]{11})(?![\w-])/;
const YOUTUBE_PATH = /(?:youtu\.be|\/(?:embed|shorts|live|v|u\/\w))\/([\w-]{11})(?![\w-])/;
const VIMEO_LINK =
  /vimeo\.com\/(?:(?:video|channels\/[^/]+|groups\/[^/]+\/videos|(?:showcase|album)\/\d+\/video)\/)?(\d+)(?:\/([\da-z]+))?/i;

export function getYouTubeId(url: string): string {
  if (YOUTUBE_ID.test(url)) {
    return url;
  }
  const match = url.match(YOUTUBE_QUERY) ?? url.match(YOUTUBE_PATH);
  return match ? match[1] : url;
}

export function getVimeoId(url: string): string {
  return url.match(VIMEO_LINK)?.[1] ?? url;
}

export function getVimeoHash(url: string): string | undefined {
  return url.match(VIMEO_LINK)?.[2] ?? url.match(/[?&]h=([\da-z]+)/i)?.[1];
}

export function resolveAspectRatio(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function toDimension(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }
  return undefined;
}

export function resolveMediaAspectRatio(width?: number, height?: number): string | undefined {
  if (!width || !height) {
    return undefined;
  }
  return `${width}/${height}`;
}
