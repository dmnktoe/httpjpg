"use client";

import {
  Box,
  FeedPanel,
  type FeedPanelImage,
  type FeedPanelItem,
  FeedPanelTab,
  FloatingWidget,
  useMediaQuery,
} from "@httpjpg/ui";
import { usePathname } from "next/navigation";
import { lazy, useRef, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

export interface FeedPanelWidgetProps {
  items: FeedPanelItem[];
}

const FeedPanelMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.FeedPanelMiniature,
  })),
);

const FEED_PATH = "/feed";
const FLOATING_QUERY = "(min-width: 64rem)";
const ZOOMED_SIZES = "(min-width: 768px) 384px, 100vw";
const closedFlag = createVisitFlag("httpjpg:feed-panel-closed");
const minimizedFlag = createVisitFlag("httpjpg:feed-panel-minimized", true);

export function FeedPanelWidget({ items }: FeedPanelWidgetProps) {
  const pathname = usePathname();
  const closed = useVisitFlag(closedFlag);
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const [zoomed, setZoomed] = useState(false);
  const [shown, setShown] = useState<FeedPanelImage>();
  const asideRef = useRef<HTMLElement>(null);
  const visible =
    items.length > 0 && pathname !== FEED_PATH && !pathname?.startsWith(`${FEED_PATH}/`);
  const sizes = zoomed ? ZOOMED_SIZES : undefined;
  const dock = useDockItem({
    id: "feed",
    label: "feed",
    openLabel: "Open the feed window again",
    tile: <FeedPanelMiniature image={shown ?? items[0]?.images[0]} sizes={sizes} />,
    minimized,
    enabled: floating && visible && !closed,
    getWindow: () => asideRef.current?.querySelector<HTMLElement>("[data-feed-panel-window]"),
    getFocusTarget: () =>
      asideRef.current?.querySelector('[data-traffic-light="minimize"]')?.closest("button"),
    setMinimized: minimizedFlag.write,
  });

  if (!visible) {
    return null;
  }

  if (closed) {
    return (
      <Box
        as="aside"
        aria-label="Latest from the feed"
        css={{
          position: "fixed",
          top: "36",
          right: "6",
          zIndex: "widget",
          display: "none",
          lg: { display: "block" },
        }}
      >
        <FeedPanelTab onOpen={() => closedFlag.write(false)} />
      </Box>
    );
  }

  return (
    <Box
      as="aside"
      ref={asideRef}
      aria-label="Latest from the feed"
      css={{ display: "none", lg: { display: "block" } }}
    >
      <FloatingWidget
        data-feed-panel=""
        data-zoomed={zoomed || undefined}
        data-minimized={dock.hidden || undefined}
        data-docked={minimized || undefined}
        aria-hidden={dock.hidden || undefined}
        inert={dock.hidden || undefined}
        floatingQuery={FLOATING_QUERY}
        css={{
          position: "fixed",
          top: "36",
          right: "6",
          zIndex: "widget",
          w: "56",
          transition: "width 0.25s ease",
          cursor: "grab",
          userSelect: "none",
          touchAction: "none",
          "&[data-zoomed]": { w: "96" },
          "&[data-minimized]": { visibility: "hidden" },
          "&[data-docked]": { visibility: "hidden" },
        }}
      >
        <FeedPanel
          items={items}
          href={FEED_PATH}
          sizes={sizes}
          onClose={() => {
            minimizedFlag.write(false);
            closedFlag.write(true);
          }}
          onMinimize={floating ? dock.minimize : undefined}
          zoomed={zoomed}
          onZoomChange={setZoomed}
          onImageChange={setShown}
        />
      </FloatingWidget>
    </Box>
  );
}
