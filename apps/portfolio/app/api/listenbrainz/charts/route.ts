import { env } from "@httpjpg/env";

import { isListenbrainzUsername, listenbrainzProfileUrl } from "@/lib/integrations/listenbrainz";
import { readListenbrainzCharts, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  resolveWidgetSetting,
  widgetConfigUnavailable,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "listenbrainz-charts", label: "ListenBrainz charts" },
  async ({ isDraft }) => {
    const { jukeboxEnabled } = await getWidgetConfig();
    if (!jukeboxEnabled) {
      return widgetNotConfigured("Jukebox", "jukebox_enabled");
    }

    const username = await resolveWidgetSetting({
      field: "listenbrainz_username",
      validate: isListenbrainzUsername,
    });
    if (username.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (username.status === "missing") {
      return widgetNotConfigured("ListenBrainz username", "listenbrainz_username");
    }

    const result = await readListenbrainzCharts(username.value, env.LISTENBRAINZ_TOKEN);
    if (!result.ok) {
      return widgetUpstreamError("ListenBrainz", result);
    }

    return widgetPayload(
      { ...result.charts, profileUrl: listenbrainzProfileUrl(username.value) },
      { isDraft, maxAge: WIDGET_MAX_AGE.listenbrainzStats },
    );
  },
);
