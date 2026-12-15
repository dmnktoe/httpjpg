import { isLetterboxdUsername } from "@/lib/integrations/letterboxd";
import { readLetterboxdShelf, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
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
  { route: "letterboxd-shelf", label: "Letterboxd shelf" },
  async ({ isDraft }) => {
    const { videoStoreEnabled } = await getWidgetConfig();
    if (!videoStoreEnabled) {
      return widgetNotConfigured("Video store", "video_store_enabled");
    }

    const username = await resolveWidgetSetting({
      field: "letterboxd_username",
      validate: isLetterboxdUsername,
    });
    if (username.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (username.status === "missing") {
      return widgetNotConfigured("Letterboxd username", "letterboxd_username");
    }

    const result = await readLetterboxdShelf(username.value);
    if (!result.ok) {
      return widgetUpstreamError("Letterboxd", result);
    }

    return widgetPayload({ films: result.films }, { isDraft, maxAge: WIDGET_MAX_AGE.letterboxd });
  },
);
