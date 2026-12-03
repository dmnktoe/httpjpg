"use client";

import {
  BuddyList,
  type BuddyStatus,
  FloatingWidget,
  SystemWindow,
  useFeedAuthor,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

const BuddyMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.BuddyMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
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
    label: "buddies",
    openLabel: "Open the buddy list again",
    tile: <BuddyMiniature status={status} />,
    minimized,
    enabled,
    getWindow: () => document.querySelector<HTMLElement>("[data-buddy-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-buddy-window] [data-system-window] button"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted) {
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
        display: "none",
        w: "15rem",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <SystemWindow
        label="buddy list"
        title="Buddy List"
        onClose={() => minimizedFlag.write(true)}
        onMinimize={dock.minimize}
      >
        <BuddyList
          name={author?.name ?? presence.data?.username ?? "httpjpg"}
          avatarSrc={presence.data?.avatar ?? author?.avatarSrc}
          status={status}
          activity={activity}
          message={message}
          loading={!presence.loaded}
        />
      </SystemWindow>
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
