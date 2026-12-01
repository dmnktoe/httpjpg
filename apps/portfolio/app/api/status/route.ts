import { getWidgetStatus, WIDGET_STATUS_MAX_AGE } from "@/lib/queries/widget-status";
import { widgetPayload, widgetRoute } from "@/lib/widget-route";

/** One request for the slow footer widgets; one that is off or failing comes back null. */
export const GET = widgetRoute({ route: "status", label: "widget status" }, async ({ isDraft }) => {
  const status = await getWidgetStatus();
  return widgetPayload(status, { isDraft, maxAge: WIDGET_STATUS_MAX_AGE });
});
