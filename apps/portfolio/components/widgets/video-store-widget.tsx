"use client";

import { type DvdFilm, DvdStack, FloatingWidget, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { lazy, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { LetterboxdFilm } from "@/lib/integrations/letterboxd";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { MinimizeBadge } from "./minimize-badge";

const DvdMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.DvdMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:video-store-minimized", true);

export function VideoStoreWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data, loaded } = useWidgetData<{ films: LetterboxdFilm[] }>("/api/letterboxd/shelf", {
    enabled: mounted && floating,
  });
  const films = (data?.films ?? []).map(toDvdFilm);
  const dock = useDockItem({
    id: "video-store",
    label: "video store",
    openLabel: "Open the video store again",
    tile: <DvdMiniature poster={films[0]?.poster} />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-video-store]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-video-store] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });
  const [index, setIndex] = useState(0);

  if (!mounted) {
    return null;
  }

  return (
    <FloatingWidget
      data-video-store=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "8rem",
        left: "21rem",
        zIndex: "widget",
        display: "none",
        w: "16rem",
        userSelect: "none",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <DvdStack
        films={films}
        index={Math.min(index, Math.max(films.length - 1, 0))}
        onIndexChange={setIndex}
        loading={!loaded}
      />
      {floating && dock.minimize && (
        <MinimizeBadge label="Minimize the video store" onMinimize={dock.minimize} />
      )}
    </FloatingWidget>
  );
}

function toDvdFilm(film: LetterboxdFilm): DvdFilm {
  return {
    title: film.title,
    year: film.year,
    rating: film.rating,
    liked: film.liked,
    rewatch: film.rewatch,
    watched: shortDate(film.watchedDate),
    poster: film.poster,
    href: film.url,
  };
}

function shortDate(iso: string | null): string | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    return null;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
