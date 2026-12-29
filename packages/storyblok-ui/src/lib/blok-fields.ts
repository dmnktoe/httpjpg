/**
 * Storyblok delivers an unset or cleared field as `""`, which a destructuring
 * default lets through.
 */
export function filledFields<T extends object>(blok: T): T {
  return Object.fromEntries(Object.entries(blok).filter(([, value]) => value !== "")) as T;
}

/** Storyblok delivers number fields as strings. */
export function toNumber(value: number | string | undefined): number | undefined {
  if (value === undefined || value === "") {
    return undefined;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}
