import { env } from "@httpjpg/env";

import { fetchWakatimeWeek } from "@/lib/integrations/wakatime";
import { WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import {
  widgetMissingEnv,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "wakatime", label: "WakaTime week" },
  async ({ isDraft }) => {
    const apiKey = env.WAKATIME_API_KEY;
    if (!apiKey) {
      return widgetMissingEnv("WakaTime", "WAKATIME_API_KEY");
    }

    const result = await fetchWakatimeWeek(apiKey);
    if (!result.ok) {
      return widgetUpstreamError("WakaTime", result);
    }

    const { totalSeconds, topLanguage, profileUrl } = result;
    return widgetPayload(
      { totalSeconds, topLanguage, profileUrl },
      { isDraft, maxAge: WIDGET_MAX_AGE.wakatime },
    );
  },
);
