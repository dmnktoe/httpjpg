// `load-env.js` uses `process.cwd`, so the NEXT_RUNTIME gate keeps it out of Edge bundles.
if (typeof window === "undefined" && process.env.NEXT_RUNTIME !== "edge") {
  try {
    require("./load-env.js");
  } catch {}
}

import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const skipValidation =
  !!process.env.SKIP_ENV_VALIDATION &&
  process.env.SKIP_ENV_VALIDATION !== "false" &&
  process.env.SKIP_ENV_VALIDATION !== "0";

const boolFromString = z
  .string()
  .optional()
  .transform((val) => {
    const v = val?.trim().toLowerCase();
    return v === "1" || v === "true";
  })
  .default("false");

export const env = createEnv({
  skipValidation,
  server: {
    STORYBLOK_PREVIEW_TOKEN: z.string().min(1, "STORYBLOK_PREVIEW_TOKEN is required"),
    STORYBLOK_PREVIEW_SECRET: z.string().min(1, "STORYBLOK_PREVIEW_SECRET is required"),
    STORYBLOK_REVALIDATE_SECRET: z.string().min(1, "STORYBLOK_REVALIDATE_SECRET is required"),
    STORYBLOK_MANAGEMENT_TOKEN: z.string().optional(),
    STORYBLOK_SPACE_ID: z.string().optional(),
    STORYBLOK_API_ENDPOINT: z.string().url().optional(),

    FEED_PUBLISH_TOKEN: z.string().optional(),

    R2_ACCOUNT_ID: z.string().optional(),
    R2_ACCESS_KEY_ID: z.string().optional(),
    R2_SECRET_ACCESS_KEY: z.string().optional(),
    R2_BUCKET: z.string().optional(),
    R2_PUBLIC_URL: z.string().url().optional(),

    SENTRY_DSN: z.string().url().optional(),
    SENTRY_ENABLE_IN_DEV: boolFromString,

    SPOTIFY_CLIENT_ID: z.string().min(1, "SPOTIFY_CLIENT_ID is required"),
    SPOTIFY_CLIENT_SECRET: z.string().min(1, "SPOTIFY_CLIENT_SECRET is required"),
    SPOTIFY_REFRESH_TOKEN: z.string().min(1, "SPOTIFY_REFRESH_TOKEN is required"),

    PSN_NPSSO: z.string().optional(),

    WEATHER_LATITUDE: z.coerce.number().default(51.3127),
    WEATHER_LONGITUDE: z.coerce.number().default(9.4797),
    WEATHER_PLACE: z.string().min(1).default("Kassel"),

    XFLUX_API_URL: z.string().url().default("https://www.xfluxapi.com/api/v1"),
    XFLUX_API_KEY: z.string().optional(),

    DISCOGS_TOKEN: z.string().optional(),
    LISTENBRAINZ_TOKEN: z.string().optional(),
    WAKATIME_API_KEY: z.string().optional(),
    UMAMI_API_URL: z.string().url().optional(),
    UMAMI_API_KEY: z.string().optional(),
    STEAM_API_KEY: z.string().optional(),
    YOUTUBE_API_KEY: z.string().optional(),
    GITHUB_API_TOKEN: z.string().optional(),

    CLOUDFLARE_API_TOKEN: z.string().optional(),
    CLOUDFLARE_ZONE_ID: z.string().optional(),

    GROQ_API_KEY: z.string().optional(),
    GROQ_MODEL: z.enum(["openai/gpt-oss-20b", "openai/gpt-oss-120b"]).default("openai/gpt-oss-20b"),

    ARCJET_KEY: z.string().optional(),

    CODECOV_TOKEN: z.string().optional(),
    ANALYZE_BUNDLE: z.enum(["true", "false"]).optional(),

    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url(),

    NEXT_PUBLIC_STORYBLOK_TOKEN: z.string().min(1),
    NEXT_PUBLIC_STORYBLOK_VERSION: z.enum(["draft", "published"]).default("published"),

    NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
    NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV: boolFromString,

    NEXT_PUBLIC_UMAMI_ID: z.string().optional(),
    NEXT_PUBLIC_UMAMI_SRC: z.string().url().default("https://cloud.umami.is/script.js"),

    NEXT_PUBLIC_APP_VERSION: z.string().optional(),
    NEXT_PUBLIC_BUILD_TIME: z.string().optional(),
    NEXT_PUBLIC_COMMIT_SHA: z.string().optional(),

    NEXT_PUBLIC_WEATHER_TIMEZONE: z.string().default("Europe/Berlin"),
  },
  runtimeEnv: {
    STORYBLOK_PREVIEW_TOKEN: process.env.STORYBLOK_PREVIEW_TOKEN,
    STORYBLOK_PREVIEW_SECRET: process.env.STORYBLOK_PREVIEW_SECRET,
    STORYBLOK_REVALIDATE_SECRET: process.env.STORYBLOK_REVALIDATE_SECRET,
    STORYBLOK_MANAGEMENT_TOKEN: process.env.STORYBLOK_MANAGEMENT_TOKEN,
    STORYBLOK_SPACE_ID: process.env.STORYBLOK_SPACE_ID,
    STORYBLOK_API_ENDPOINT: process.env.STORYBLOK_API_ENDPOINT,

    FEED_PUBLISH_TOKEN: process.env.FEED_PUBLISH_TOKEN,

    R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
    R2_BUCKET: process.env.R2_BUCKET,
    R2_PUBLIC_URL: process.env.R2_PUBLIC_URL,

    SENTRY_DSN: process.env.SENTRY_DSN,
    SENTRY_ENABLE_IN_DEV: process.env.SENTRY_ENABLE_IN_DEV,

    SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
    SPOTIFY_REFRESH_TOKEN: process.env.SPOTIFY_REFRESH_TOKEN,

    PSN_NPSSO: process.env.PSN_NPSSO,

    WEATHER_LATITUDE: process.env.WEATHER_LATITUDE,
    WEATHER_LONGITUDE: process.env.WEATHER_LONGITUDE,
    WEATHER_PLACE: process.env.WEATHER_PLACE,

    XFLUX_API_URL: process.env.XFLUX_API_URL,
    XFLUX_API_KEY: process.env.XFLUX_API_KEY,

    DISCOGS_TOKEN: process.env.DISCOGS_TOKEN,
    LISTENBRAINZ_TOKEN: process.env.LISTENBRAINZ_TOKEN,
    WAKATIME_API_KEY: process.env.WAKATIME_API_KEY,
    UMAMI_API_URL: process.env.UMAMI_API_URL,
    UMAMI_API_KEY: process.env.UMAMI_API_KEY,
    STEAM_API_KEY: process.env.STEAM_API_KEY,
    YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
    GITHUB_API_TOKEN: process.env.GITHUB_API_TOKEN,

    CLOUDFLARE_API_TOKEN: process.env.CLOUDFLARE_API_TOKEN,
    CLOUDFLARE_ZONE_ID: process.env.CLOUDFLARE_ZONE_ID,

    GROQ_API_KEY: process.env.GROQ_API_KEY,
    GROQ_MODEL: process.env.GROQ_MODEL,

    ARCJET_KEY: process.env.ARCJET_KEY,

    CODECOV_TOKEN: process.env.CODECOV_TOKEN,
    ANALYZE_BUNDLE: process.env.ANALYZE_BUNDLE,

    NODE_ENV: process.env.NODE_ENV,

    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,

    NEXT_PUBLIC_STORYBLOK_TOKEN: process.env.NEXT_PUBLIC_STORYBLOK_TOKEN,
    NEXT_PUBLIC_STORYBLOK_VERSION: process.env.NEXT_PUBLIC_STORYBLOK_VERSION,

    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV: process.env.NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV,

    NEXT_PUBLIC_UMAMI_ID: process.env.NEXT_PUBLIC_UMAMI_ID,
    NEXT_PUBLIC_UMAMI_SRC: process.env.NEXT_PUBLIC_UMAMI_SRC,

    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
    NEXT_PUBLIC_BUILD_TIME: process.env.NEXT_PUBLIC_BUILD_TIME,
    NEXT_PUBLIC_COMMIT_SHA: process.env.NEXT_PUBLIC_COMMIT_SHA,

    NEXT_PUBLIC_WEATHER_TIMEZONE: process.env.NEXT_PUBLIC_WEATHER_TIMEZONE,
  },
});
