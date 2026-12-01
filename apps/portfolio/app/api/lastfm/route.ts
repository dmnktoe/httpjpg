import { env } from "@httpjpg/env";

import { fetchLastfmScrobbles, isLastfmUsername } from "@/lib/integrations/lastfm";
import { isListenbrainzUsername } from "@/lib/integrations/listenbrainz";
import { readListenbrainzScrobbles, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import {
  resolveWidgetSetting,
  widgetConfigUnavailable,
  widgetMissingEnv,
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "lastfm", label: "Last.fm scrobbles" },
  async ({ isDraft }) => {
    const listenbrainz = await resolveWidgetSetting({
      field: "listenbrainz_username",
      validate: isListenbrainzUsername,
    });
    if (listenbrainz.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (listenbrainz.status === "ok") {
      const scrobbles = await readListenbrainzScrobbles(listenbrainz.value);
      if (!scrobbles) {
        return widgetUpstreamError("ListenBrainz", {
          status: 502,
          message: "ListenBrainz had no listens. Check listenbrainz_username in the config story.",
        });
      }
      return widgetPayload(scrobbles, { isDraft, maxAge: WIDGET_MAX_AGE.lastfm });
    }

    const apiKey = env.LASTFM_API_KEY;
    if (!apiKey) {
      return widgetMissingEnv("Last.fm", "LASTFM_API_KEY");
    }

    const username = await resolveWidgetSetting({
      field: "lastfm_username",
      validate: isLastfmUsername,
    });
    if (username.status === "unavailable") {
      return widgetConfigUnavailable();
    }
    if (username.status === "missing") {
      return widgetNotConfigured("Last.fm username", "lastfm_username");
    }

    const result = await fetchLastfmScrobbles(username.value, apiKey);
    if (!result.ok) {
      return widgetUpstreamError("Last.fm", result);
    }

    return widgetPayload(
      { tracks: result.tracks, total: result.total, playCount: null, source: "lastfm" },
      { isDraft, maxAge: WIDGET_MAX_AGE.lastfm },
    );
  },
);
