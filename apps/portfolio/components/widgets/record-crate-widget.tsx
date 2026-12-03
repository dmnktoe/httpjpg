"use client";

import {
  type CrateRecord,
  FloatingWidget,
  RecordCrate,
  SystemWindow,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { DiscogsRelease } from "@/lib/integrations/discogs";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

const RecordCrateMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.RecordCrateMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:record-crate-minimized", true);

export function RecordCrateWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data, loaded } = useWidgetData<{ releases: DiscogsRelease[] }>("/api/discogs/crate", {
    enabled: mounted && floating,
  });
  const records = (data?.releases ?? []).map(toCrateRecord);
  const dock = useDockItem({
    id: "record-crate",
    label: "crate",
    openLabel: "Open the record crate again",
    tile: <RecordCrateMiniature cover={records[0]?.cover} />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-record-crate-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-record-crate-window] [data-place=front]"),
    setMinimized: minimizedFlag.write,
  });
  const [index, setIndex] = useState(0);

  if (!mounted) {
    return null;
  }

  return (
    <FloatingWidget
      data-record-crate-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      noDragSelector="[data-record-crate]"
      css={{
        position: "fixed",
        top: "6rem",
        left: "19.5rem",
        zIndex: "widget",
        display: "none",
        w: "16rem",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <SystemWindow
        label="record crate"
        title="Crate"
        onClose={() => minimizedFlag.write(true)}
        onMinimize={dock.minimize}
      >
        <RecordCrate
          records={records}
          index={Math.min(index, Math.max(records.length - 1, 0))}
          onIndexChange={setIndex}
          loading={!loaded}
        />
      </SystemWindow>
    </FloatingWidget>
  );
}

function toCrateRecord(release: DiscogsRelease): CrateRecord {
  return {
    title: release.title,
    artist: release.artist,
    meta: [release.year, release.format].filter(Boolean).join(" · ") || null,
    cover: release.thumb,
    href: release.url,
  };
}
