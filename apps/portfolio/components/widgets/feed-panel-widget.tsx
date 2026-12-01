"use client";

import {
  Box,
  FeedPanel,
  FeedPanelDock,
  type FeedPanelImage,
  type FeedPanelItem,
  FeedPanelTab,
  FloatingWidget,
  playGenie,
  useMediaQuery,
} from "@httpjpg/ui";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export interface FeedPanelWidgetProps {
  items: FeedPanelItem[];
}

interface VisitFlag {
  subscribe: (listener: () => void) => () => void;
  read: () => boolean;
  write: (value: boolean) => void;
}

type Genie = "minimize" | "restore";

const FEED_PATH = "/feed";
const FLOATING_QUERY = "(min-width: 64rem)";
const ZOOMED_SIZES = "(min-width: 768px) 384px, 100vw";
// A closed or minimized window stays so for the visit, across client navigations and reloads.
const closedFlag = createVisitFlag("httpjpg:feed-panel-closed");
const minimizedFlag = createVisitFlag("httpjpg:feed-panel-minimized");

export function FeedPanelWidget({ items }: FeedPanelWidgetProps) {
  const pathname = usePathname();
  const closed = useSyncExternalStore(closedFlag.subscribe, closedFlag.read, readServerFlag);
  const minimized = useSyncExternalStore(
    minimizedFlag.subscribe,
    minimizedFlag.read,
    readServerFlag,
  );
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const [zoomed, setZoomed] = useState(false);
  const [shown, setShown] = useState<FeedPanelImage>();
  const [genie, setGenie] = useState<Genie | null>(null);
  const asideRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!genie) {
      return;
    }
    const aside = asideRef.current;
    const frame = aside?.querySelector<HTMLElement>("[data-feed-panel-window]");
    const slot = aside?.querySelector<HTMLElement>("[data-feed-panel-dock-window]");
    const settle = () => {
      // Commit the real window (or dock) before the cleanup takes the overlay's last frame away.
      flushSync(() => {
        minimizedFlag.write(genie === "minimize");
        setGenie(null);
      });
      const focusTarget =
        genie === "minimize"
          ? aside?.querySelector<HTMLElement>("[data-feed-panel-dock]")
          : frame?.querySelector('[data-traffic-light="minimize"]')?.closest("button");
      focusTarget?.focus({ preventScroll: true });
    };
    let active = true;
    const playback =
      frame && slot ? playGenie(frame, slot.getBoundingClientRect(), { direction: genie }) : null;
    (playback?.finished ?? Promise.resolve()).then(() => {
      if (active) {
        settle();
      }
    });
    return () => {
      active = false;
      playback?.dispose();
    };
  }, [genie]);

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
        <FeedPanelTab onOpen={() => closedFlag.write(false)} />
      </Box>
    );
  }

  // From `lg` up the yellow light pours the window into a dock at the bottom of the screen; in
  // the page flow there is no screen edge to pour it into, so it rolls up where it stands.
  const docked = floating && (minimized || genie !== null);
  const sizes = zoomed ? ZOOMED_SIZES : undefined;

  return (
    <Box
      as="aside"
      ref={asideRef}
      aria-label="Latest from the feed"
      css={{ px: "4", py: "10", bg: "pageBg", lg: { p: "0" } }}
    >
      <FloatingWidget
        data-feed-panel=""
        data-zoomed={zoomed || undefined}
        data-minimized={docked || undefined}
        aria-hidden={docked || undefined}
        inert={docked || undefined}
        floatingQuery={FLOATING_QUERY}
        css={{
          w: "full",
          maxW: "80",
          mx: "auto",
          transition: "max-width 0.25s ease, width 0.25s ease",
          "&[data-zoomed]": { maxW: "lg" },
          "&[data-minimized]": { visibility: "hidden" },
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
          sizes={sizes}
          onClose={() => {
            minimizedFlag.write(false);
            closedFlag.write(true);
          }}
          onMinimize={floating ? () => setGenie((current) => current ?? "minimize") : undefined}
          rolledUp={minimized && !floating}
          onRollUpChange={minimizedFlag.write}
          zoomed={zoomed}
          onZoomChange={setZoomed}
          onImageChange={setShown}
        />
      </FloatingWidget>
      {docked && (
        <FeedPanelDock
          image={shown ?? items[0]?.images[0]}
          sizes={sizes}
          empty={genie !== null}
          onOpen={() => setGenie((current) => current ?? "restore")}
          css={{
            position: "fixed",
            bottom: "0",
            left: "50%",
            zIndex: "widget",
            transform: "translateX(-50%)",
          }}
        />
      )}
    </Box>
  );
}

function createVisitFlag(key: string): VisitFlag {
  const listeners = new Set<() => void>();
  let inMemory = false;
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read() {
      try {
        return window.sessionStorage.getItem(key) === "1";
      } catch {
        return inMemory;
      }
    },
    write(value) {
      inMemory = value;
      try {
        if (value) {
          window.sessionStorage.setItem(key, "1");
        } else {
          window.sessionStorage.removeItem(key);
        }
      } catch {
        // Quota or private-mode failures fall back to `inMemory`.
      }
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

function readServerFlag(): boolean {
  return false;
}
