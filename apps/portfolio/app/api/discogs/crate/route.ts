import { env } from "@httpjpg/env";

import { isDiscogsUsername } from "@/lib/integrations/discogs";
import { readDiscogsCrate, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import {
  resolveWidgetSetting,
  widgetConfigUnavailable,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "discogs-crate", label: "Discogs crate" },
  async ({ isDraft }) => {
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

    const result = await readDiscogsCrate(username.value, env.DISCOGS_TOKEN);
    if (!result.ok) {
      return widgetUpstreamError("Discogs", result);
    }

    return widgetPayload(
      { releases: result.releases },
      { isDraft, maxAge: WIDGET_MAX_AGE.discogs },
    );
  },
);
