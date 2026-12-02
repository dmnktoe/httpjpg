import { env } from "@httpjpg/env";
import { cacheLife } from "next/cache";

import {
  fetchVisitorCount,
  isUmamiWebsiteId,
  type UmamiConfig,
  umamiApiUrl,
} from "@/lib/integrations/umami";
import { WIDGET_FAILURE_MAX_AGE, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getFeatureFlags } from "@/lib/queries/widgets";
import {
  widgetMissingEnv,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute({ route: "visitors", label: "Visitors" }, async ({ isDraft }) => {
  const flags = await getFeatureFlags();
  if (!flags.visitorsCounterEnabled) {
    return widgetNotConfigured("Visitors counter", "visitors_counter_enabled");
  }

  const websiteId = env.NEXT_PUBLIC_UMAMI_ID;
  const apiKey = env.UMAMI_API_KEY;
  const apiUrl = umamiApiUrl(env.UMAMI_API_URL, env.NEXT_PUBLIC_UMAMI_SRC);
  if (!isUmamiWebsiteId(websiteId) || !apiKey || !apiUrl) {
    return widgetMissingEnv("Visitors counter", "NEXT_PUBLIC_UMAMI_ID and UMAMI_API_KEY");
  }

  const result = await readVisitors({ apiUrl, websiteId, apiKey });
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
  cacheLife({ revalidate: result.ok ? WIDGET_MAX_AGE.visitors : WIDGET_FAILURE_MAX_AGE });
  return result;
}
