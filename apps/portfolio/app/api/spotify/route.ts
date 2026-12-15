import { env } from "@httpjpg/env";

import { readSpotifyStatus, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "spotify", label: "Spotify track" },
  async ({ isDraft }) => {
    const { spotifyStatusEnabled } = await getWidgetConfig();
    if (!spotifyStatusEnabled) {
      return widgetNotConfigured("Spotify line", "spotify_status_enabled");
    }

    const result = await readSpotifyStatus(
      env.SPOTIFY_CLIENT_ID,
      env.SPOTIFY_CLIENT_SECRET,
      env.SPOTIFY_REFRESH_TOKEN,
    );
    if (!result.ok) {
      return widgetUpstreamError("Spotify", result);
    }

    return widgetPayload({ track: result.track }, { isDraft, maxAge: WIDGET_MAX_AGE.spotify });
  },
);
