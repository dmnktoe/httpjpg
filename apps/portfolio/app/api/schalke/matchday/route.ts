import { readSchalkeMatchday, WIDGET_MAX_AGE } from "@/lib/queries/widget-status";
import { widgetPayload, widgetRoute, widgetUpstreamError } from "@/lib/widget-route";

export const GET = widgetRoute(
  { route: "schalke-matchday", label: "Schalke matchday" },
  async ({ isDraft }) => {
    const result = await readSchalkeMatchday();
    if (!result.ok) {
      return widgetUpstreamError("OpenLigaDB", result);
    }

    const { last, next, standing, url } = result;
    return widgetPayload(
      { last, next, standing, url },
      { isDraft, maxAge: WIDGET_MAX_AGE.schalke },
    );
  },
);
