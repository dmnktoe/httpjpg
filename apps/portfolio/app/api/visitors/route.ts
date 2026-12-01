import { env } from "@httpjpg/env";
import { cacheLife } from "next/cache";

import {
  fetchVisitorCount,
  isUmamiWebsiteId,
  type UmamiConfig,
  umamiApiUrl,
} from "@/lib/integrations/umami";
import { WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getFeatureFlags } from "@/lib/queries/widgets";
import {
  widgetMissingEnv,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

/** A refused login is held this long, so the footer does not knock on Umami every request. */
const RETRY_SECONDS = 60;

export const GET = widgetRoute({ route: "visitors", label: "Visitors" }, async ({ isDraft }) => {
  const flags = await getFeatureFlags();
  if (!flags.visitorsCounterEnabled) {
    return widgetNotConfigured("Visitors counter", "visitors_counter_enabled");
  }

  const websiteId = env.NEXT_PUBLIC_UMAMI_ID;
  const username = env.UMAMI_API_USERNAME;
  const password = env.UMAMI_API_PASSWORD;
  const apiUrl = umamiApiUrl(env.UMAMI_API_URL, env.NEXT_PUBLIC_UMAMI_SRC);
  if (!isUmamiWebsiteId(websiteId) || !username || !password || !apiUrl) {
    return widgetMissingEnv(
      "Visitors counter",
      "NEXT_PUBLIC_UMAMI_ID, UMAMI_API_USERNAME and UMAMI_API_PASSWORD",
    );
  }

  const result = await readVisitors({ apiUrl, websiteId, username, password });
  if (!result.ok) {
    return widgetUpstreamError("Umami", result);
  }

  const { visitors, pageviews, online } = result;
  return widgetPayload(
    { visitors, pageviews, online },
    { isDraft, maxAge: WIDGET_MAX_AGE.visitors },
  );
});

async function readVisitors(config: UmamiConfig) {
  "use cache";
  const result = await fetchVisitorCount(config);
  cacheLife({ revalidate: result.ok ? WIDGET_MAX_AGE.visitors : RETRY_SECONDS });
  return result;
}
