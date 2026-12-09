// Without zod, so client modules don't ship it: `env.mjs` validates the same variables on the server.
export const publicEnv = {
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN || undefined,
  NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV: isTrue(process.env.NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV),
  NEXT_PUBLIC_UMAMI_ID: process.env.NEXT_PUBLIC_UMAMI_ID || undefined,
  NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION || undefined,
  NEXT_PUBLIC_WEATHER_TIMEZONE: process.env.NEXT_PUBLIC_WEATHER_TIMEZONE || "Europe/Berlin",
};

// Must match `boolFromString` in `env.mjs`.
function isTrue(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === "1" || normalized === "true";
}
