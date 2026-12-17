"use client";

import { FloatingWidget, useFeedAuthor, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { BuddyList, type BuddyStatus } from "@httpjpg/ui/buddy-list";
import { lazy } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { FLOATING_QUERY } from "@/lib/floating-query";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

const BuddyMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.BuddyMiniature,
  })),
);

const POLL_MS = 30_000;
const minimizedFlag = createVisitFlag("httpjpg:buddy-list-minimized", true);

export function BuddyListWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const author = useFeedAuthor();
  const enabled = mounted && floating;
  const presence = useWidgetData<BuddyPresence>("/api/discord", { pollMs: POLL_MS, enabled });
  const status = presence.data?.status ?? "offline";
  const dock = useDockItem({
    id: "buddy-list",
    label: "messenger",
    openLabel: "Open the messenger again",
    tile: <BuddyMiniature status={status} />,
    minimized,
    enabled,
    getWindow: () => document.querySelector<HTMLElement>("[data-buddy-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-buddy-window] [data-buddy-minimize]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted || !floating) {
    return null;
  }

  const details = presence.data?.activityDetails;
  const activity =
    details?.type === "game"
      ? { text: `Playing ${details.name}`, icon: details.icon, meta: details.playtime }
      : null;
  const message =
    details?.type === "custom" ? [details.emoji, details.text].filter(Boolean).join(" ") : null;

  return (
    <FloatingWidget
      data-buddy-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        right: "1.5rem",
        bottom: "4.75rem",
        zIndex: "widget",
        w: "15rem",
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <BuddyList
        name={author?.name ?? presence.data?.username ?? "httpjpg"}
        avatarSrc={presence.data?.avatar ?? author?.avatarSrc}
        status={status}
        activity={activity}
        message={message}
        loading={!presence.loaded}
        onMinimize={dock.minimize}
        onClose={() => minimizedFlag.write(true)}
      />
    </FloatingWidget>
  );
}

interface BuddyPresence {
  status?: BuddyStatus;
  username?: string | null;
  avatar?: string | null;
  activityDetails?:
    | { type: "game"; name: string; icon: string | null; playtime: string | null }
    | { type: "custom"; text: string; emoji: string }
    | null;
}
