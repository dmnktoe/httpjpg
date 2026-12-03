import { publicEnv } from "@httpjpg/env/public";
import * as Sentry from "@sentry/nextjs";

import { getSentryConfig } from "./config";

export function initSentryEdge() {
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
    tracesSampleRate: isProduction ? 0.05 : 1.0,
    debug: false,
    integrations: [],
    ignoreErrors: ["ECONNRESET", "ETIMEDOUT", "NetworkError"],
    beforeSend(event) {
      event.contexts = { ...event.contexts, runtime: { name: "Edge" } };
      return event;
    },
  });
}

export function captureEdgeException(error: unknown, context?: Record<string, unknown>) {
  Sentry.withScope((scope) => {
    if (context) {
      scope.setContext("custom", context);
    }
    Sentry.captureException(error);
  });
}

export { Sentry };
