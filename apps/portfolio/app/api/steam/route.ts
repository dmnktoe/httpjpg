import { env } from "@httpjpg/env";

import { isSteamProfile } from "@/lib/integrations/steam";
import { readSteamStatus, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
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

export const GET = widgetRoute({ route: "steam", label: "Steam games" }, async ({ isDraft }) => {
  const { steamEnabled } = await getWidgetConfig();
  if (!steamEnabled) {
    return widgetNotConfigured("Steam", "steam_enabled");
  }

  const apiKey = env.STEAM_API_KEY;
  if (!apiKey) {
    return widgetMissingEnv("Steam", "STEAM_API_KEY");
  }

  const steamId = await resolveWidgetSetting({ field: "steam_id", validate: isSteamProfile });
  if (steamId.status === "unavailable") {
    return widgetConfigUnavailable();
  }
  if (steamId.status === "missing") {
    return widgetNotConfigured("Steam profile", "steam_id");
  }

  const result = await readSteamStatus(steamId.value, apiKey);
  if (!result.ok) {
    return widgetUpstreamError("Steam", result);
  }

  return widgetPayload(result.status, { isDraft, maxAge: WIDGET_MAX_AGE.steam });
});
