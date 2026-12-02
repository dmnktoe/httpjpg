"use client";

import { trackNowPlayingClick } from "@httpjpg/analytics";
import { IDLE_GLOW, NowPlaying } from "@httpjpg/now-playing";
import { useNowPlaying } from "@httpjpg/spotify";
import { Box, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import dynamic from "next/dynamic";
import { lazy, useRef } from "react";
import { createPortal } from "react-dom";

import { useDockItem } from "@/components/providers/dock-provider";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

const NowPlayingMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.NowPlayingMiniature,
  })),
);

const IDLE_ARTWORK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23a3a3a3' width='100' height='100'/%3E%3Ctext x='50' y='50' font-family='monospace' font-size='40' text-anchor='middle' dy='.3em' fill='white'%3E♪%3C/text%3E%3C/svg%3E";

// ASCII faces: ⋄ eyes for idle/premium, ╳ for an error.
const PREMIUM_ARTWORK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23a3a3a3' width='100' height='100'/%3E%3Ctext x='50' y='50' font-family='monospace' font-size='30' font-weight='bold' text-anchor='middle' dy='.35em' fill='%23ef4444'%3E⋄_⋄%3C/text%3E%3C/svg%3E";

const ERROR_ARTWORK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ef4444' width='100' height='100'/%3E%3Ctext x='50' y='50' font-family='monospace' font-size='30' font-weight='bold' text-anchor='middle' dy='.35em' fill='white'%3E╳_╳%3C/text%3E%3C/svg%3E";

const DANGER_COLOR = "rgba(239, 68, 68, 0.9)";
const DANGER_TEXT_COLOR = "#ef4444";
// The widget only shows from `md` up, where it floats over the page; that is where it docks.
const FLOATING_QUERY = "(min-width: 48rem)";
const minimizedFlag = createVisitFlag("httpjpg:now-playing-minimized");

function NowPlayingWidgetComponent() {
  const mounted = useHasMounted();
  const { data, isLoading, errorCode } = useNowPlaying({
    endpoint: "/api/spotify/now-playing",
    pollInterval: 10000,
  });
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const containerRef = useRef<HTMLDivElement>(null);

  const errorView =
    errorCode === "premium_missing"
      ? {
          title: "╳╳ premium missing 🫪 ╳╳",
          artist: "⋄ ⋄ ⋄ (spotify(no_premium)) ⋄ ⋄ ⋄",
          artwork: PREMIUM_ARTWORK,
          vibrantColor: IDLE_GLOW,
          textColor: DANGER_TEXT_COLOR,
        }
      : errorCode
        ? {
            title: "╳╳ error 500 ╳╳",
            artist: "⋄ ⋄ ⋄ (spotify(error)) ⋄ ⋄ ⋄",
            artwork: ERROR_ARTWORK,
            vibrantColor: DANGER_COLOR,
            textColor: "white",
          }
        : null;

  const dock = useDockItem({
    id: "now-playing",
    label: (!errorView && data?.title) || "now playing",
    openLabel: "Open now playing again",
    tile: (
      <NowPlayingMiniature
        artwork={errorView?.artwork ?? (data?.artwork || IDLE_ARTWORK)}
        isPlaying={!errorView && Boolean(data?.isPlaying)}
      />
    ),
    minimized,
    enabled: mounted && floating,
    getWindow: () => containerRef.current?.querySelector<HTMLElement>("[data-now-playing]"),
    // The pill's blurred glow reaches past its box; cut at the box it would turn into a hard edge.
    bleed: 16,
    getFocusTarget: () =>
      containerRef.current?.querySelector<HTMLElement>("[data-now-playing-minimize]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted) {
    return null;
  }

  const handleClick = () => {
    trackNowPlayingClick(
      data && !errorCode
        ? { title: data.title, artist: data.artist, href: data.trackUrl }
        : undefined,
    );
  };

  const onMinimize = floating ? dock.minimize : undefined;

  const content = (
    <Box
      ref={containerRef}
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      onClick={handleClick}
      css={{
        display: "none",
        md: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      {errorView ? (
        <NowPlaying
          title={errorView.title}
          artist={errorView.artist}
          artwork={errorView.artwork}
          isPlaying={false}
          autoExtractColor={false}
          vibrantColor={errorView.vibrantColor}
          textColor={errorView.textColor}
          onMinimize={onMinimize}
        />
      ) : (
        <NowPlaying
          title={isLoading ? "Loading..." : data?.title || "╱╱ #welovemusic ╱╱"}
          artist={isLoading ? "..." : data?.artist || "⋄ ⋄ ⋄ (spotify(none)) ⋄ ⋄ ⋄"}
          artwork={data?.artwork || IDLE_ARTWORK}
          isPlaying={data?.isPlaying || false}
          isLoading={isLoading}
          autoExtractColor={!!data && !isLoading}
          vibrantColor={!data || isLoading ? IDLE_GLOW : undefined}
          textColor={!data || isLoading ? "white" : undefined}
          onMinimize={onMinimize}
        />
      )}
    </Box>
  );

  return createPortal(content, document.body);
}

export const NowPlayingWidget = dynamic(() => Promise.resolve(NowPlayingWidgetComponent), {
  ssr: false,
});
