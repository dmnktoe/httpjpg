"use client";

import {
  FloatingWidget,
  Jukebox,
  type JukeboxChart,
  type JukeboxKind,
  type JukeboxRange,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { ListenbrainzChart, ListenbrainzCharts } from "@/lib/integrations/listenbrainz-charts";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { MinimizeBadge } from "./minimize-badge";

const JukeboxMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.JukeboxMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:jukebox-minimized", true);

interface ChartsPayload extends ListenbrainzCharts {
  profileUrl: string;
}

export function JukeboxWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data, loaded } = useWidgetData<ChartsPayload>("/api/listenbrainz/charts", {
    enabled: mounted && floating,
  });
  const charts = data ? toCharts(data) : null;
  const [picked, setPicked] = useState<JukeboxRange | null>(null);
  const [kind, setKind] = useState<JukeboxKind>("artists");
  const range = picked ?? firstRange(charts);
  const dock = useDockItem({
    id: "jukebox",
    label: "jukebox",
    openLabel: "Open the jukebox again",
    tile: <JukeboxMiniature cover={charts?.[range].cover} />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-jukebox-widget]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-jukebox-widget] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted || !floating) {
    return null;
  }

  return (
    <FloatingWidget
      data-jukebox-widget=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "5.5rem",
        right: "17rem",
        zIndex: "widget",
        w: "19rem",
        userSelect: "none",
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <Jukebox
        charts={charts}
        range={range}
        kind={kind}
        onRangeChange={setPicked}
        onKindChange={setKind}
        profileHref={data?.profileUrl}
        loading={!loaded}
      />
      {floating && dock.minimize && (
        <MinimizeBadge label="Minimize the jukebox" onMinimize={dock.minimize} />
      )}
    </FloatingWidget>
  );
}

function toCharts(payload: ChartsPayload): Record<JukeboxRange, JukeboxChart> {
  return {
    week: toChart(payload.week),
    month: toChart(payload.month),
    allTime: toChart(payload.allTime),
  };
}

function toChart(chart: ListenbrainzChart): JukeboxChart {
  return {
    artists: chart.artists.map(toEntry),
    releases: chart.releases.map(toEntry),
    recordings: chart.recordings.map(toEntry),
    activity: chart.activity,
    cover: chart.cover,
  };
}

function toEntry({ name, artist, count, url }: ListenbrainzChart["artists"][number]) {
  return { name, artist, count, href: url };
}

function firstRange(charts: Record<JukeboxRange, JukeboxChart> | null): JukeboxRange {
  return (
    RANGE_ORDER.find((range) => {
      const chart = charts?.[range];
      return chart && chart.artists.length + chart.releases.length + chart.recordings.length > 0;
    }) ?? "week"
  );
}

const RANGE_ORDER = ["week", "month", "allTime"] as const;
