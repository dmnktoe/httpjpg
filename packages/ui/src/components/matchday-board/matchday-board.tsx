import { css } from "styled-system/css";

import { Box } from "../box/box";

export type MatchdayOutcome = "win" | "draw" | "loss";
export type MatchdayTrend = "up" | "down" | "same";

export interface MatchdayTeam {
  name: string;
  crest?: string | null;
}

export interface MatchdayNext {
  home: MatchdayTeam;
  away: MatchdayTeam;
  competition: string;
  kickoff: string;
}

export interface MatchdayResult {
  home: MatchdayTeam;
  away: MatchdayTeam;
  homeGoals: number;
  awayGoals: number;
  outcome: MatchdayOutcome;
}

export interface MatchdayStanding {
  position: number;
  points: number;
  trend: MatchdayTrend;
}

export interface MatchdayBoardProps {
  club: string;
  href?: string;
  next?: MatchdayNext | null;
  remaining?: number | null;
  live?: boolean;
  matchday?: boolean;
  last?: MatchdayResult | null;
  standing?: MatchdayStanding | null;
  loading?: boolean;
}

export function MatchdayBoard({
  club,
  href,
  next,
  remaining,
  live = false,
  matchday = false,
  last,
  standing,
  loading = false,
}: MatchdayBoardProps) {
  const lamp = live ? "live" : matchday ? "matchday" : null;

  return (
    <Box
      data-matchday-board=""
      data-lamp={lamp ?? undefined}
      css={{ position: "relative", w: "17rem" }}
    >
      <div className={CASING_CLASS}>
        <header className={BANNER_CLASS}>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className={CLUB_CLASS}>
              {club}
            </a>
          ) : (
            <span className={CLUB_CLASS}>{club}</span>
          )}
          <span data-matchday-lamp="" className={LAMP_CLASS}>
            <span aria-hidden="true" className={BULB_CLASS} />
            {lamp && <span className={LAMP_LABEL_CLASS}>{lamp}</span>}
          </span>
        </header>

        <section aria-label="Next match" className={DISPLAY_CLASS}>
          <p className={LED_CLASS} data-tone="dim">
            {next && live ? "on now" : "next match"}
            {next ? ` · ${next.competition}` : ""}
          </p>
          {next ? (
            <>
              <Countdown remaining={remaining ?? null} live={live} />
              <Fixture home={next.home} away={next.away} />
              <p className={LED_CLASS} data-tone="dim">
                {next.kickoff}
              </p>
            </>
          ) : (
            <p className={LED_CLASS} data-size="lg" data-tone="dim">
              {loading ? "· · ·" : "no fixture yet"}
            </p>
          )}
        </section>

        <div className={PANELS_CLASS}>
          <section aria-label="Last result" className={DISPLAY_CLASS}>
            <p className={LED_CLASS} data-tone="dim">
              last{last ? ` · ${last.outcome}` : ""}
            </p>
            {last ? (
              <>
                <p className={LED_CLASS} data-size="xl" data-tone={last.outcome}>
                  {last.homeGoals}:{last.awayGoals}
                </p>
                <p className={LED_CLASS} data-tone="white" data-fit="">
                  {last.home.name} – {last.away.name}
                </p>
              </>
            ) : (
              <p className={LED_CLASS} data-size="xl" data-tone="dim">
                {loading ? "·" : "–"}
              </p>
            )}
          </section>

          <section aria-label="Table" className={DISPLAY_CLASS}>
            <p className={LED_CLASS} data-tone="dim">
              table
            </p>
            {standing ? (
              <>
                <p className={LED_CLASS} data-size="xl" data-tone="white">
                  {standing.position}.
                  <span
                    data-matchday-trend={standing.trend}
                    aria-label={TREND_LABELS[standing.trend]}
                    className={TREND_CLASS}
                  >
                    {TREND_GLYPHS[standing.trend]}
                  </span>
                </p>
                <p className={LED_CLASS} data-tone="white">
                  {standing.points} pts
                </p>
              </>
            ) : (
              <p className={LED_CLASS} data-size="xl" data-tone="dim">
                {loading ? "·" : "–"}
              </p>
            )}
          </section>
        </div>
      </div>
    </Box>
  );
}

function Countdown({ remaining, live }: { remaining: number | null; live: boolean }) {
  if (live) {
    return (
      <p data-matchday-live="" className={LED_CLASS} data-size="xxl" data-tone="loss">
        live
      </p>
    );
  }
  if (remaining === null || remaining <= 0) {
    return (
      <p className={LED_CLASS} data-size="xxl" data-tone="dim">
        {remaining === null ? "--:--" : "full time"}
      </p>
    );
  }

  const parts = splitRemaining(remaining);
  return (
    <div role="timer" aria-label={countdownLabel(parts)} className={FLAPS_ROW_CLASS}>
      {UNITS.map((unit) => (
        <span key={unit.key} className={UNIT_CLASS} aria-hidden="true">
          <span className={FLAPS_CLASS}>
            {String(Math.min(parts[unit.key], 99))
              .padStart(2, "0")
              .split("")
              .map((digit, place) => (
                <span key={`${place}:${digit}`} data-matchday-flap="" className={FLAP_CLASS}>
                  {digit}
                </span>
              ))}
          </span>
          <span className={UNIT_LABEL_CLASS}>{unit.label}</span>
        </span>
      ))}
    </div>
  );
}

function Fixture({ home, away }: { home: MatchdayTeam; away: MatchdayTeam }) {
  return (
    <p className={FIXTURE_CLASS}>
      <span className={TEAM_CLASS} data-side="home">
        <span className={LED_CLASS} data-tone="white" data-fit="">
          {home.name}
        </span>
        <Crest team={home} />
      </span>
      <span className={LED_CLASS} data-tone="dim">
        vs
      </span>
      <span className={TEAM_CLASS} data-side="away">
        <Crest team={away} />
        <span className={LED_CLASS} data-tone="white" data-fit="">
          {away.name}
        </span>
      </span>
    </p>
  );
}

function Crest({ team }: { team: MatchdayTeam }) {
  if (!team.crest) {
    return null;
  }
  return <img src={team.crest} alt="" draggable={false} className={CREST_CLASS} />;
}

interface RemainingParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function splitRemaining(remaining: number): RemainingParts {
  const total = Math.floor(remaining / 1000);
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function countdownLabel({ days, hours, minutes }: RemainingParts): string {
  const parts = [
    days > 0 ? `${days} ${days === 1 ? "day" : "days"}` : null,
    hours > 0 ? `${hours} ${hours === 1 ? "hour" : "hours"}` : null,
    `${minutes} ${minutes === 1 ? "minute" : "minutes"}`,
  ].filter(Boolean);
  return `${parts.join(", ")} until kick-off`;
}

const UNITS = [
  { key: "days", label: "days" },
  { key: "hours", label: "hrs" },
  { key: "minutes", label: "min" },
  { key: "seconds", label: "sec" },
] as const;

const TREND_GLYPHS: Record<MatchdayTrend, string> = { up: "▲", down: "▼", same: "–" };
const TREND_LABELS: Record<MatchdayTrend, string> = {
  up: "up",
  down: "down",
  same: "unchanged",
};

const CASING_CLASS = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "0.375rem",
  p: "0.625rem",
  bgColor: "#262d38",
  backgroundImage: [
    "radial-gradient(circle at 0.3125rem 0.3125rem, #c4cbd6 0 0.0625rem, #59616d 0.09375rem, transparent 0.125rem)",
    "radial-gradient(circle at calc(100% - 0.3125rem) 0.3125rem, #c4cbd6 0 0.0625rem, #59616d 0.09375rem, transparent 0.125rem)",
    "radial-gradient(circle at 0.3125rem calc(100% - 0.3125rem), #c4cbd6 0 0.0625rem, #59616d 0.09375rem, transparent 0.125rem)",
    "radial-gradient(circle at calc(100% - 0.3125rem) calc(100% - 0.3125rem), #c4cbd6 0 0.0625rem, #59616d 0.09375rem, transparent 0.125rem)",
    "linear-gradient(#465060, #262d38 45%, #161b23)",
  ].join(", "),
  border: "1px solid #090c11",
  borderRadius: "0.625rem",
  boxShadow:
    "0 1rem 2rem rgba(0, 0, 0, 0.45), 0 0.125rem 0.375rem rgba(0, 0, 0, 0.35), inset 0 1px rgba(255, 255, 255, 0.22), inset 0 -1px rgba(0, 0, 0, 0.5)",
});

const BANNER_CLASS = css({
  position: "relative",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "0.5rem",
  px: "0.625rem",
  py: "0.3125rem",
  bg: "linear-gradient(#3a86d8, #0a5bb5 48%, #004d9d 52%, #003b7a)",
  border: "1px solid #002a5c",
  borderRadius: "0.3125rem",
  boxShadow: "inset 0 1px rgba(255, 255, 255, 0.45), 0 1px 0 rgba(255, 255, 255, 0.08)",
  overflow: "hidden",
});

const CLUB_CLASS = css({
  color: "white",
  fontFamily: "headline",
  fontSize: "1.0625rem",
  lineHeight: "1.1",
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  textDecoration: "none",
  whiteSpace: "nowrap",
  textShadow: "0 1px 0 rgba(0, 0, 0, 0.45)",
  _hover: { textDecoration: "underline", textUnderlineOffset: "0.15em" },
  _focusVisible: { borderRadius: "0.125rem", outline: "2px solid white", outlineOffset: "2px" },
});

const LAMP_CLASS = css({
  display: "inline-flex",
  flexShrink: 0,
  alignItems: "center",
  gap: "0.3125rem",
});

const BULB_CLASS = css({
  display: "block",
  w: "0.5625rem",
  h: "0.5625rem",
  bg: "radial-gradient(circle at 35% 30%, #a35a55, #4a1210 70%)",
  border: "1px solid rgba(0, 0, 0, 0.55)",
  borderRadius: "full",
  boxShadow: "inset 0 1px 1px rgba(255, 255, 255, 0.25)",
  "[data-lamp] &": {
    bg: "radial-gradient(circle at 35% 30%, #fff1ec, #ff4436 45%, #b3150b)",
    boxShadow:
      "0 0 0.375rem 0.0625rem rgba(255, 68, 54, 0.85), inset 0 1px 1px rgba(255, 255, 255, 0.6)",
  },
  "[data-lamp=live] &": {
    animation: "caretBlink 1s steps(1, end) infinite",
    _motionReduce: { animation: "none" },
  },
});

const LAMP_LABEL_CLASS = css({
  color: "white",
  fontFamily: "mono",
  fontSize: "0.5625rem",
  fontWeight: "bold",
  letterSpacing: "0.12em",
  textTransform: "uppercase",
  textShadow: "0 1px 0 rgba(0, 0, 0, 0.45)",
});

const DISPLAY_CLASS = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  gap: "0.25rem",
  minW: 0,
  px: "0.5625rem",
  py: "0.4375rem",
  bg: "radial-gradient(120% 90% at 50% 0%, #161a20, #050608 70%)",
  border: "1px solid #000",
  borderRadius: "0.25rem",
  boxShadow: "inset 0 0.125rem 0.375rem rgba(0, 0, 0, 0.9), 0 1px 0 rgba(255, 255, 255, 0.1)",
});

const PANELS_CLASS = css({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "0.375rem",
});

const LED_CLASS = css({
  color: "#ffb22e",
  fontFamily: "mono",
  fontSize: "0.6875rem",
  fontWeight: "bold",
  lineHeight: "1.2",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  textShadow: "0 0 0.3125rem currentColor",
  maskImage: "radial-gradient(circle, #000 0.05rem, rgba(0, 0, 0, 0.35) 0.075rem)",
  maskSize: "0.125rem 0.125rem",
  "&[data-tone=dim]": { color: "rgba(255, 178, 46, 0.62)" },
  "&[data-tone=white]": { color: "#f6f1e3" },
  "&[data-tone=win]": { color: "#5dff8a" },
  "&[data-tone=draw]": { color: "#ffb22e" },
  "&[data-tone=loss]": { color: "#ff5a4e" },
  "&[data-size=lg]": { py: "0.5rem", fontSize: "0.875rem", textAlign: "center" },
  "&[data-size=xl]": { fontSize: "1.375rem", lineHeight: "1.1", letterSpacing: "0.04em" },
  "&[data-size=xxl]": {
    fontSize: "1.5rem",
    lineHeight: "1.5",
    letterSpacing: "0.12em",
    textAlign: "center",
  },
  "&[data-fit]": { minW: 0, textOverflow: "ellipsis", whiteSpace: "nowrap", overflow: "hidden" },
});

const TREND_CLASS = css({
  ml: "0.375rem",
  fontSize: "0.75rem",
  verticalAlign: "0.25em",
  "&[data-matchday-trend=up]": { color: "#5dff8a" },
  "&[data-matchday-trend=down]": { color: "#ff5a4e" },
  "&[data-matchday-trend=same]": { color: "rgba(255, 178, 46, 0.62)" },
});

const FLAPS_ROW_CLASS = css({
  display: "flex",
  justifyContent: "space-between",
  py: "0.125rem",
});

const UNIT_CLASS = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "0.1875rem",
});

const FLAPS_CLASS = css({
  display: "flex",
  gap: "0.125rem",
  perspective: "8rem",
});

const FLAP_CLASS = css({
  position: "relative",
  display: "grid",
  placeItems: "center",
  w: "1.1875rem",
  h: "1.625rem",
  color: "#f6f1e3",
  fontFamily: "mono",
  fontSize: "1.1875rem",
  fontWeight: "bold",
  bg: "linear-gradient(#3a3f47, #24282e 50%, #1a1d22 50%, #2a2e35)",
  borderRadius: "0.1875rem",
  boxShadow: "0 1px 0 rgba(255, 255, 255, 0.08), inset 0 1px rgba(255, 255, 255, 0.12)",
  transformOrigin: "center top",
  animation: "flapDown 0.28s ease-out",
  _motionReduce: { animation: "none" },
  _after: {
    position: "absolute",
    top: "50%",
    right: 0,
    left: 0,
    content: '""',
    h: "1px",
    bg: "rgba(0, 0, 0, 0.85)",
    boxShadow: "0 1px rgba(255, 255, 255, 0.06)",
  },
});

const UNIT_LABEL_CLASS = css({
  color: "rgba(255, 178, 46, 0.62)",
  fontFamily: "mono",
  fontSize: "0.5rem",
  fontWeight: "bold",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
});

const FIXTURE_CLASS = css({
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  gap: "0.375rem",
});

const TEAM_CLASS = css({
  display: "flex",
  alignItems: "center",
  gap: "0.3125rem",
  minW: 0,
  "&[data-side=home]": { justifyContent: "flex-end" },
});

const CREST_CLASS = css({
  flexShrink: 0,
  w: "1rem",
  h: "1rem",
  objectFit: "contain",
  imageRendering: "pixelated",
});
