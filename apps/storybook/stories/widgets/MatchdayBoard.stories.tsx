import { MatchdayBoard, type MatchdayNext, type MatchdayResult } from "@httpjpg/ui";
import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";

/**
 * The Schalke matchday as a stadium scoreboard of its own: a royal-blue
 * banner with the club and a matchday lamp (lit on matchday, blinking while
 * the match is on) over black dot-matrix displays. Split-flap digits count
 * down to the next kick-off; below sit the last result, coloured by its
 * outcome, and the table position with its trend.
 */
const meta = {
  title: "Widgets/MatchdayBoard",
  component: MatchdayBoard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof MatchdayBoard>;

export default meta;

function crest(ground: string, figure: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><path d="M1 0h6v5l-3 3-3-3z" fill="${ground}"/><path d="M3 2h2v3H3z" fill="${figure}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const NEXT: MatchdayNext = {
  home: { name: "S04", crest: crest("#004d9d", "#ffffff") },
  away: { name: "Köln", crest: crest("#ffffff", "#e3000f") },
  competition: "2. Bundesliga",
  kickoff: "Sat 21 Nov · 13:00",
};

const LAST: MatchdayResult = {
  home: { name: "Hertha", crest: crest("#0a4fa0", "#ffffff") },
  away: { name: "S04", crest: crest("#004d9d", "#ffffff") },
  homeGoals: 1,
  awayGoals: 2,
  outcome: "win",
};

const STANDING = { position: 4, points: 24, trend: "up" } as const;

const HOUR = 60 * 60 * 1000;

function Ticking({
  from,
  ...props
}: { from: number } & Partial<Parameters<typeof MatchdayBoard>[0]>) {
  const [remaining, setRemaining] = useState(from);
  useEffect(() => {
    const timer = window.setInterval(() => setRemaining((left) => left - 1000), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <MatchdayBoard
      club="FC Schalke 04"
      href="https://schalke04.de"
      next={NEXT}
      remaining={remaining}
      last={LAST}
      standing={STANDING}
      {...props}
    />
  );
}

function Stands({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ padding: 40, background: "linear-gradient(#1d3b2a, #0f2418)" }}>{children}</div>
  );
}

export const CountingDown: StoryObj = {
  render: () => (
    <Stands>
      <Ticking from={3 * 24 * HOUR + 4 * HOUR + 12 * 60 * 1000 + 59 * 1000} />
    </Stands>
  ),
};

export const Matchday: StoryObj = {
  render: () => (
    <Stands>
      <Ticking from={2 * HOUR + 47 * 60 * 1000 + 3000} matchday />
    </Stands>
  ),
};

export const Live: StoryObj = {
  render: () => (
    <Stands>
      <MatchdayBoard
        club="FC Schalke 04"
        href="https://schalke04.de"
        next={NEXT}
        remaining={-25 * 60 * 1000}
        live
        matchday
        last={{ ...LAST, homeGoals: 2, awayGoals: 2, outcome: "draw" }}
        standing={{ position: 6, points: 21, trend: "same" }}
      />
    </Stands>
  ),
};

export const SummerBreak: StoryObj = {
  render: () => (
    <Stands>
      <MatchdayBoard
        club="FC Schalke 04"
        next={null}
        last={{ ...LAST, homeGoals: 3, awayGoals: 0, outcome: "loss" }}
        standing={{ position: 11, points: 44, trend: "down" }}
      />
    </Stands>
  ),
};

export const WarmingUp: StoryObj = {
  render: () => (
    <Stands>
      <MatchdayBoard club="FC Schalke 04" loading />
    </Stands>
  ),
};
