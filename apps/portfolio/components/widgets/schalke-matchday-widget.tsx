"use client";

import {
  FloatingWidget,
  MatchdayBoard,
  type MatchdayTeam,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { lazy, useEffect, useState } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import type { SchalkeMatchday } from "@/lib/integrations/schalke";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { MinimizeBadge } from "./minimize-badge";

const SchalkeMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.SchalkeMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const POLL_MS = 5 * 60 * 1000;
const minimizedFlag = createVisitFlag("httpjpg:schalke-minimized", true);

export function SchalkeMatchdayWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const { data, loaded } = useWidgetData<SchalkeMatchday>("/api/schalke/matchday", {
    enabled: mounted && floating,
    pollMs: POLL_MS,
  });
  const now = useNow(60_000);
  const { matchday, live } = matchMoment(data?.next?.kickoff, now);
  const dock = useDockItem({
    id: "schalke-matchday",
    label: "matchday",
    openLabel: "Open the matchday board again",
    tile: <SchalkeMiniature matchday={matchday} live={live} />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-schalke-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-schalke-window] [data-minimize-badge]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted) {
    return null;
  }

  return (
    <FloatingWidget
      data-schalke-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "9rem",
        left: "calc(50% + 2rem)",
        zIndex: "widget",
        display: "none",
        w: "17rem",
        userSelect: "none",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <Scoreboard data={data} loading={!loaded} ticking={!dock.hidden} />
      {floating && dock.minimize && (
        <MinimizeBadge label="Minimize the matchday board" onMinimize={dock.minimize} />
      )}
    </FloatingWidget>
  );
}

interface ScoreboardProps {
  data: SchalkeMatchday | null;
  loading: boolean;
  ticking: boolean;
}

function Scoreboard({ data, loading, ticking }: ScoreboardProps) {
  const now = useNow(ticking ? 1000 : 60_000);
  const { kickoff, live, matchday } = matchMoment(data?.next?.kickoff, now);
  const next = data?.next;
  const last = data?.last;

  return (
    <MatchdayBoard
      club="FC Schalke 04"
      href={data?.url}
      next={
        next && kickoff !== null
          ? {
              home: team(next.home, next.homeCrest),
              away: team(next.away, next.awayCrest),
              competition: competitionLabel(next.competition),
              kickoff: kickoffLabel(kickoff),
            }
          : null
      }
      remaining={kickoff === null ? null : kickoff - now}
      live={live}
      matchday={matchday}
      last={
        last
          ? {
              home: team(last.home, last.homeCrest),
              away: team(last.away, last.awayCrest),
              homeGoals: last.homeGoals,
              awayGoals: last.awayGoals,
              outcome: last.outcome,
            }
          : null
      }
      standing={data?.standing}
      loading={loading}
    />
  );
}

function useNow(intervalMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}

function matchMoment(
  iso: string | undefined,
  now: number,
): { kickoff: number | null; live: boolean; matchday: boolean } {
  const time = iso ? Date.parse(iso) : Number.NaN;
  if (!Number.isFinite(time)) {
    return { kickoff: null, live: false, matchday: false };
  }
  const live = now >= time && now < time + MATCH_MS;
  return { kickoff: time, live, matchday: live || berlinDay(now) === berlinDay(time) };
}

function team(name: string, crest: string | null): MatchdayTeam {
  return { name, crest };
}

function competitionLabel(shortcut: string): string {
  return COMPETITIONS[shortcut] ?? shortcut.toUpperCase();
}

function berlinDay(time: number): string {
  return DAY_FORMAT.format(time);
}

function kickoffLabel(time: number): string {
  const parts = Object.fromEntries(
    KICKOFF_FORMAT.formatToParts(time).map((part) => [part.type, part.value]),
  );
  return `${parts.weekday} ${parts.day} ${parts.month} · ${parts.hour}:${parts.minute}`;
}

const MATCH_MS = 2 * 60 * 60 * 1000;

const COMPETITIONS: Record<string, string> = {
  bl1: "Bundesliga",
  bl2: "2. Bundesliga",
  bl3: "3. Liga",
  dfb: "DFB-Pokal",
};

const DAY_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Berlin",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const KICKOFF_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Berlin",
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
