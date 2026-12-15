import { env } from "@httpjpg/env";

import { isDiscogsUsername } from "@/lib/integrations/discogs";
import { readDiscogsCollection, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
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
  { route: "discogs", label: "Discogs collection" },
  async ({ isDraft }) => {
    const { discogsEnabled } = await getWidgetConfig();
    if (!discogsEnabled) {
      return widgetNotConfigured("Discogs", "discogs_enabled");
    }

    const username = await resolveWidgetSetting({
      field: "discogs_username",
      validate: isDiscogsUsername,
    });
    if (username.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (username.status === "missing") {
      return widgetNotConfigured("Discogs username", "discogs_username");
    }

    const result = await readDiscogsCollection(username.value, env.DISCOGS_TOKEN);
    if (!result.ok) {
      return widgetUpstreamError("Discogs", result);
    }

    return widgetPayload(
      { releases: result.releases },
      { isDraft, maxAge: WIDGET_MAX_AGE.discogs },
    );
  },
);
