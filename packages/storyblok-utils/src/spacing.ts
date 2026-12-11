import { spacing } from "@httpjpg/tokens";

const MARGIN_SIDES = ["mt", "mb", "ml", "mr"] as const;

export function isMarginSide(side: string): boolean {
  return (MARGIN_SIDES as readonly string[]).includes(side);
}

// Storyblok rejects a leading `-`, so the CMS stores `−4` and Panda gets `-4`.
export function spacingToken(key?: string): string | undefined {
  return key?.startsWith(MINUS) ? `-${key.slice(1)}` : key;
}

export function spacingValue(cmsKey?: string): string | undefined {
  const key = spacingToken(cmsKey);
  if (!key) {
    return undefined;
  }
  const isNegative = key.startsWith("-");
  const unsigned = isNegative ? key.slice(1) : key;
  // The keys come from CMS content, so `"constructor"` must not reach the prototype.
  if (!Object.prototype.hasOwnProperty.call(spacing, unsigned)) {
    return undefined;
  }
  const value = (spacing as Record<string, string>)[unsigned];
  if (!isNegative) {
    return value;
  }
  return unsigned === "0" ? undefined : `-${value}`;
}

export function spacingLabel(key: string): string {
  const value = spacingValue(key);
  return value ? `${key} (${value})`.replace(/-/g, MINUS) : key;
}

const MINUS = "\u2212";
