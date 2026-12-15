"use client";

import { Box, FloatingWidget, Slideshow, useMediaQuery } from "@httpjpg/ui";
import { lazy } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { MinimizeBadge } from "@/components/widgets/minimize-badge";
import { FLOATING_QUERY } from "@/lib/floating-query";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { NOSTALGIA_ICONS } from "./nostalgia-icons";

const NostalgiaMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.NostalgiaMiniature,
  })),
);

const minimizedFlag = createVisitFlag("httpjpg:nostalgia-minimized", true);

export function NostalgiaSlideshow() {
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const dock = useDockItem({
    id: "nostalgia",
    label: "nostalgia",
    openLabel: "Open the nostalgia slideshow again",
    tile: <NostalgiaMiniature />,
    minimized,
    enabled: floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-nostalgia]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-nostalgia] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });

  if (!floating) {
    return null;
  }

  return (
    <FloatingWidget
      data-nostalgia=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        bottom: "4",
        left: "4",
        zIndex: "widget",
        w: "4.375rem",
        h: "auto",
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <Box css={{ transform: "rotate(-4deg)", pointerEvents: "none" }}>
        <Slideshow
          images={NOSTALGIA_ICONS}
          effect="flip"
          aspectRatio="auto"
          autoplayDelay={5000}
          paused={dock.hidden}
          speed={800}
          showNavigation={false}
          disableBlurOnLoad
          css={{
            pointerEvents: "none",
            "& .swiper": {
              borderRadius: "8px",
              overflow: "hidden",
            },
            "& img": {
              width: "100px",
              height: "auto",
              objectFit: "contain",
              imageRendering: "crisp-edges",
            },
          }}
        />
      </Box>
      {dock.minimize && (
        <MinimizeBadge
          label="Minimize the nostalgia slideshow"
          onMinimize={dock.minimize}
          placement="outside"
        />
      )}
    </FloatingWidget>
  );
}
