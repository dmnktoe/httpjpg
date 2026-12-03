/**
 * The `NEXT_PUBLIC_*` values browser code reads, without the schema: `env.mjs` validates the
 * same variables wherever it is imported on the server (the build reads it through
 * `next.config.ts`), and Next inlines each `process.env.NEXT_PUBLIC_*` below as a literal.
 * Import `env` on the server and this in client modules — `env` would ship zod and the
 * whole schema with every page.
 */
export const publicEnv = {
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN || undefined,
  NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV: isTrue(process.env.NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV),
  NEXT_PUBLIC_UMAMI_ID: process.env.NEXT_PUBLIC_UMAMI_ID || undefined,
  NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || undefined,
  NEXT_PUBLIC_WEATHER_TIMEZONE: process.env.NEXT_PUBLIC_WEATHER_TIMEZONE || "Europe/Berlin",
};

/** As `boolFromString` in `env.mjs`. */
function isTrue(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === "1" || normalized === "true";
}
