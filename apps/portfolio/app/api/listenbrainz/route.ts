import { env } from "@httpjpg/env";

import { isListenbrainzUsername } from "@/lib/integrations/listenbrainz";
import { readListenbrainzListens, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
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
  { route: "listenbrainz", label: "ListenBrainz listens" },
  async ({ isDraft }) => {
    const { listenbrainzEnabled } = await getWidgetConfig();
    if (!listenbrainzEnabled) {
      return widgetNotConfigured("ListenBrainz", "listenbrainz_enabled");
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

    const listens = await readListenbrainzListens(username.value, env.LISTENBRAINZ_TOKEN);
    if (!listens) {
      return widgetUpstreamError("ListenBrainz", {
        status: 502,
        message: "ListenBrainz had no listens. Check listenbrainz_username in the config story.",
      });
    }

    return widgetPayload(listens, { isDraft, maxAge: WIDGET_MAX_AGE.listenbrainz });
  },
);
