"use client";

import {
  CalendarMonth,
  FloatingWidget,
  SystemWindow,
  useClientNow,
  useHasMounted,
  useMediaQuery,
} from "@httpjpg/ui";
import { useRouter } from "next/navigation";
import { lazy, useMemo, useState } from "react";
import { css } from "styled-system/css";

import { useDockItem } from "@/components/providers/dock-provider";
import {
  type CalendarEntry,
  type DatedEntry,
  datedEntries,
  entriesOn,
  localIso,
  monthTitle,
  monthWeeks,
  shiftMonth,
  WEEKDAYS,
} from "@/lib/calendar/month";
import { FLOATING_QUERY } from "@/lib/floating-query";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

export interface CalendarWidgetProps {
  entries: CalendarEntry[];
}

const CalendarMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.CalendarMiniature,
  })),
);

const minimizedFlag = createVisitFlag("httpjpg:calendar-minimized", true);

export function CalendarWidget({ entries }: CalendarWidgetProps) {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const router = useRouter();
  const dock = useDockItem({
    id: "calendar",
    label: "calendar",
    openLabel: "Open the calendar again",
    tile: <CalendarMiniature />,
    minimized,
    enabled: mounted && floating,
    getWindow: () => document.querySelector<HTMLElement>("[data-calendar]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-calendar] [aria-pressed=true]"),
    setMinimized: minimizedFlag.write,
  });

  // Ticks by the minute, so a page left open past midnight moves on to the new day.
  const now = useClientNow();
  const today = now ? localIso(new Date(now)) : "";
  const dated = useMemo(() => datedEntries(entries), [entries]);
  // Both follow today until the visitor picks a day or steps to another month.
  const [picked, setPicked] = useState<string | null>(null);
  const [paged, setPaged] = useState<MonthView | null>(null);
  const selected = picked ?? today;
  const view = paged ?? monthOf(selected);

  if (!mounted || !floating || !today) {
    return null;
  }

  const shown = entriesOn(dated, selected);
  const latest = dated.find((entry) => entry.date <= today);

  const goTo = (iso: string) => {
    setPicked(iso === today ? null : iso);
    setPaged(null);
  };

  const follow = (entry: DatedEntry) => {
    if (entry.external) {
      window.open(entry.href, "_blank", "noopener,noreferrer");
    } else {
      router.push(entry.href);
    }
  };

  return (
    <FloatingWidget
      data-calendar=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      noDragSelector="[data-calendar-month]"
      css={{
        position: "fixed",
        top: "6rem",
        left: "1.5rem",
        zIndex: "widget",
        w: "17rem",
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <SystemWindow
        label="calendar"
        title="Calendar"
        onClose={() => minimizedFlag.write(true)}
        onMinimize={dock.minimize}
      >
        <CalendarMonth
          title={monthTitle(view.year, view.month)}
          weekdays={WEEKDAYS}
          weeks={monthWeeks(view.year, view.month, dated, today)}
          selected={selected}
          onSelect={goTo}
          onPrevious={() => setPaged(shiftMonth(view.year, view.month, -1))}
          onNext={() => setPaged(shiftMonth(view.year, view.month, 1))}
          onToday={() => goTo(today)}
        >
          <div data-calendar-agenda="" className={AGENDA_CLASS}>
            <p className={DATE_CLASS}>{longDate(selected)}</p>
            {shown.length > 0 ? (
              <ul className={LIST_CLASS}>
                {shown.map((entry) => (
                  <li key={`${entry.kind}-${entry.href}`}>
                    <button
                      type="button"
                      data-kind={entry.kind}
                      onClick={() => follow(entry)}
                      className={ENTRY_CLASS}
                    >
                      <span className={KIND_CLASS}>{entry.kind}</span>
                      {entry.title}
                      {entry.external ? " ↗" : ""}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={EMPTY_CLASS}>
                Nothing on this day.
                {latest && latest.date !== selected && (
                  <>
                    {" "}
                    <button type="button" onClick={() => goTo(latest.date)} className={JUMP_CLASS}>
                      Latest: {longDate(latest.date)}
                    </button>
                  </>
                )}
              </p>
            )}
          </div>
        </CalendarMonth>
      </SystemWindow>
    </FloatingWidget>
  );
}

function monthOf(iso: string): MonthView {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 };
}

function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

const AGENDA_CLASS = css({
  minH: "4.5rem",
  px: "0.5rem",
  py: "0.375rem",
  bg: "linear-gradient(to bottom, #fbfbfb, #f1f1f1)",
  borderTop: "1px solid #c9c9c9",
});

const DATE_CLASS = css({
  m: "0",
  mb: "0.25rem",
  color: "#4a4a4a",
  fontSize: "0.625rem",
  fontWeight: "bold",
});

const LIST_CLASS = css({
  display: "flex",
  flexDirection: "column",
  gap: "0.125rem",
  m: "0",
  p: "0",
  listStyle: "none",
});

const ENTRY_CLASS = css({
  display: "flex",
  alignItems: "baseline",
  gap: "0.375rem",
  w: "full",
  px: "0.25rem",
  py: "0.1875rem",
  color: "#1a1a1a",
  fontSize: "0.6875rem",
  textAlign: "left",
  bg: "transparent",
  border: "none",
  borderRadius: "0.1875rem",
  cursor: "pointer",
  _hover: { color: "#ffffff", bg: "linear-gradient(to bottom, #6a9be0, #3a6fc4)" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "1px" },
});

const KIND_CLASS = css({
  flexShrink: 0,
  px: "0.25rem",
  color: "#ffffff",
  fontSize: "0.5rem",
  fontWeight: "bold",
  textTransform: "uppercase",
  bg: "#2f7de1",
  borderRadius: "full",
  "[data-kind=post] > &": { bg: "#f72585" },
});

const EMPTY_CLASS = css({ m: "0", color: "#8a8a8a", fontSize: "0.625rem" });

const JUMP_CLASS = css({
  p: "0",
  color: "#3a6fc4",
  textDecoration: "underline",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  font: "inherit",
});

interface MonthView {
  year: number;
  month: number;
}
