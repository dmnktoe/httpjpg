import { readSchalkeStatus, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { getWidgetConfig } from "@/lib/queries/widgets";
import {
  widgetNotConfigured,
  widgetPayload,
  widgetRoute,
  widgetUpstreamError,
} from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "schalke", label: "Schalke status" },
  async ({ isDraft }) => {
    const { schalkeEnabled } = await getWidgetConfig();
    if (!schalkeEnabled) {
      return widgetNotConfigured("Schalke 04", "schalke_enabled");
    }

    const result = await readSchalkeStatus();
    if (!result.ok) {
      return widgetUpstreamError("OpenLigaDB", result);
    }

    const { fixture, upcoming, standing, url } = result;
    return widgetPayload(
      { fixture, upcoming, standing, url },
      { isDraft, maxAge: WIDGET_MAX_AGE.schalke },
    );
  },
);
