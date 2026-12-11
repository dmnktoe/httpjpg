import { publicEnv } from "@httpjpg/env/public";
import * as Sentry from "@sentry/nextjs";

import { getSentryConfig } from "./config";

export function initSentryClient() {
  const { dsn, environment, release, isProduction, isEnabled } = getSentryConfig({
    dsn: publicEnv.NEXT_PUBLIC_SENTRY_DSN,
    enableInDev: publicEnv.NEXT_PUBLIC_SENTRY_ENABLE_IN_DEV,
    environment: process.env.NODE_ENV,
    appVersion: publicEnv.NEXT_PUBLIC_APP_VERSION,
  });
  if (!dsn || !isEnabled || Sentry.getClient()) {
    return;
  }

  Sentry.init({
    dsn,
    environment,
    release,
    enabled: isEnabled,
    dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
    attachStacktrace: true,
    normalizeDepth: 5,
    tracesSampleRate: isProduction ? 0.1 : 1.0,
    debug: false,
    replaysOnErrorSampleRate: 1.0,
    replaysSessionSampleRate: isProduction ? 0.01 : 0.1,
    denyUrls: [/extensions\//i, /^chrome:\/\//i, /^moz-extension:\/\//i, /^safari-extension:\/\//i],
    ignoreErrors: [
      "top.GLOBALS",
      "chrome-extension://",
      "moz-extension://",
      "ComboSearch",
      "atomicFindClose",
      "fb_xd_fragment",
      "NetworkError",
      "Failed to fetch",
      "Load failed",
      "ResizeObserver loop completed with undelivered notifications",
      "ResizeObserver loop limit exceeded",
    ],
    beforeSend(event) {
      if (event.request) {
        event.request.headers = {
          ...event.request.headers,
          "User-Agent": navigator.userAgent,
        };
      }
      return event;
    },
  });
}

export function captureClientException(
  error: unknown,
  context?: Parameters<typeof Sentry.captureException>[1],
) {
  Sentry.captureException(error, context);
}

// oxlint-disable-next-line import/namespace
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

export { Sentry };
