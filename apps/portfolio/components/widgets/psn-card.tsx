"use client";

import { FloatingWidget, Image, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { lazy } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { PsnTrophy } from "@/lib/integrations/psn-trophies";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { MinimizeBadge } from "./minimize-badge";

export interface PSNCardProps {
  username?: string;
}

const TrophyPodiumMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.TrophyPodiumMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:psn-card-minimized", true);

export function PSNCard({ username }: PSNCardProps) {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data } = useWidgetData<{ trophies?: PsnTrophy[] }>("/api/psn-trophies", {
    enabled: mounted && floating && Boolean(username),
  });
  const trophy = data?.trophies?.[0];
  const dock = useDockItem({
    id: "psn",
    label: "psn",
    openLabel: "Open the PSN card again",
    tile: <TrophyPodiumMiniature grade={trophy?.type} icon={trophy?.image} />,
    minimized,
    enabled: mounted && floating && Boolean(username),
    getWindow: () => document.querySelector<HTMLElement>("[data-psn-card]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-psn-card] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted || !username) {
    return null;
  }

  return (
    <FloatingWidget
      data-psn-card=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        bottom: "6.75rem",
        left: "4",
        zIndex: "widget",
        display: "none",
        w: "15.625rem",
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <Image
        src={psnCardUrl(username)}
        alt={`PSN Profile: ${username}`}
        css={{
          display: "block",
          width: "100%",
          height: "auto",
        }}
        draggable={false}
      />
      {floating && dock.minimize && (
        <MinimizeBadge label="Minimize the PSN card" onMinimize={dock.minimize} />
      )}
    </FloatingWidget>
  );
}

function psnCardUrl(username: string): string {
  return `https://card.psnprofiles.com/1/${username}.png`;
}
