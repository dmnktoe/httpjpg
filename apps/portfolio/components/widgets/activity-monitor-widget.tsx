"use client";

import {
  ActivityMonitor,
  FloatingWidget,
  SystemWindow,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import {
  type ActivityPayload,
  activityStats,
  codingPoints,
  commitPoints,
} from "@/lib/activity/monitor";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

const ActivityMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.ActivityMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const POLL_MS = 300_000;
const minimizedFlag = createVisitFlag("httpjpg:activity-monitor-minimized", true);

export function ActivityMonitorWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const enabled = mounted && floating;
  const activity = useWidgetData<ActivityPayload>("/api/activity", { pollMs: POLL_MS, enabled });
  const commits = commitPoints(activity.data);
  const dock = useDockItem({
    id: "activity-monitor",
    label: "activity",
    openLabel: "Open the activity monitor again",
    tile: <ActivityMiniature values={commits.map((point) => point.value)} />,
    minimized,
    enabled,
    getWindow: () => document.querySelector<HTMLElement>("[data-activity-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-activity-window] [data-system-window] button"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted) {
    return null;
  }

  const coding = codingPoints(activity.data);
  const series = [
    ...(commits.length
      ? [{ title: "Commits — 14 days", color: "green" as const, points: commits }]
      : []),
    ...(coding.length
      ? [{ title: "Coding hours — 7 days", color: "red" as const, points: coding }]
      : []),
  ];

  return (
    <FloatingWidget
      data-activity-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "6rem",
        left: "calc(50% - 12rem)",
        zIndex: "widget",
        display: "none",
        w: "24rem",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <SystemWindow
        label="activity monitor"
        title="Activity Monitor"
        onClose={() => minimizedFlag.write(true)}
        onMinimize={dock.minimize}
      >
        <ActivityMonitor
          series={series}
          stats={activityStats(activity.data)}
          loading={!activity.loaded}
        />
      </SystemWindow>
    </FloatingWidget>
  );
}
