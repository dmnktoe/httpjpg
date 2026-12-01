"use client";

import { Box, FeedPanel, type FeedPanelItem, FeedPanelTab, FloatingWidget } from "@httpjpg/ui";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

export interface FeedPanelWidgetProps {
  items: FeedPanelItem[];
}

const FEED_PATH = "/feed";
const FLOATING_QUERY = "(min-width: 64rem)";
// A closed window stays closed for the visit, across client navigations and reloads.
const CLOSED_KEY = "httpjpg:feed-panel-closed";

const closedListeners = new Set<() => void>();
// Where storage is refused (private mode), the choice lasts until the next page load.
let closedInMemory = false;

export function FeedPanelWidget({ items }: FeedPanelWidgetProps) {
  const pathname = usePathname();
  const closed = useSyncExternalStore(subscribeClosed, readClosed, readServerClosed);
  const [zoomed, setZoomed] = useState(false);

  if (!items.length || pathname === FEED_PATH || pathname?.startsWith(`${FEED_PATH}/`)) {
    return null;
  }

  if (closed) {
    return (
      <Box
        as="aside"
        aria-label="Latest from the feed"
        css={{
          display: "flex",
          justifyContent: "center",
          px: "4",
          py: "4",
          bg: "pageBg",
          lg: { position: "fixed", top: "36", right: "6", zIndex: "widget", p: "0" },
        }}
      >
        <FeedPanelTab onOpen={() => writeClosed(false)} />
      </Box>
    );
  }

  return (
    <Box
      as="aside"
      aria-label="Latest from the feed"
      css={{ px: "4", py: "10", bg: "pageBg", lg: { p: "0" } }}
    >
      <FloatingWidget
        data-feed-panel=""
        data-zoomed={zoomed || undefined}
        floatingQuery={FLOATING_QUERY}
        css={{
          w: "full",
          maxW: "80",
          mx: "auto",
          transition: "max-width 0.25s ease, width 0.25s ease",
          "&[data-zoomed]": { maxW: "lg" },
          lg: {
            position: "fixed",
            top: "36",
            right: "6",
            zIndex: "widget",
            w: "56",
            cursor: "grab",
            userSelect: "none",
            touchAction: "none",
            "&[data-zoomed]": { w: "96" },
          },
        }}
      >
        <FeedPanel
          items={items}
          href={FEED_PATH}
          sizes={zoomed ? "(min-width: 768px) 384px, 100vw" : undefined}
          onClose={() => writeClosed(true)}
          zoomed={zoomed}
          onZoomChange={setZoomed}
        />
      </FloatingWidget>
    </Box>
  );
}

function subscribeClosed(listener: () => void): () => void {
  closedListeners.add(listener);
  return () => closedListeners.delete(listener);
}

function readClosed(): boolean {
  try {
    return window.sessionStorage.getItem(CLOSED_KEY) === "1";
  } catch {
    return closedInMemory;
  }
}

function readServerClosed(): boolean {
  return false;
}

function writeClosed(closed: boolean) {
  closedInMemory = closed;
  try {
    if (closed) {
      window.sessionStorage.setItem(CLOSED_KEY, "1");
    } else {
      window.sessionStorage.removeItem(CLOSED_KEY);
    }
  } catch {
    // Quota or private-mode failures fall back to `closedInMemory`.
  }
  for (const listener of closedListeners) {
    listener();
  }
}
