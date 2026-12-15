import { env } from "@httpjpg/env";

import { isXUsername } from "@/lib/integrations/x-posts";
import { readX, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  resolveWidgetSetting,
  widgetConfigUnavailable,
  widgetMissingEnv,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute({ route: "x", label: "X posts" }, async ({ isDraft }) => {
  const { xEnabled, xClientEnabled } = await getWidgetConfig();
  if (!xEnabled && !xClientEnabled) {
    return widgetNotConfigured("X", "x_enabled or x_client_enabled");
  }

  const apiKey = env.XFLUX_API_KEY;
  if (!apiKey) {
    return widgetMissingEnv("X", "XFLUX_API_KEY");
  }

  const username = await resolveWidgetSetting({ field: "x_username", validate: isXUsername });
  if (username.status === "unavailable") {
    return widgetConfigUnavailable();
  }
  if (username.status === "missing") {
    return widgetNotConfigured("X username", "x_username");
  }

  const timeline = await readX(username.value, env.XFLUX_API_URL, apiKey);
  if (!timeline) {
    return widgetUpstreamError("X", {
      status: 502,
      message: "XFlux had no posts. Check XFLUX_API_KEY and x_username in the config story.",
    });
  }

  return widgetPayload(timeline, { isDraft, maxAge: WIDGET_MAX_AGE.x });
});
