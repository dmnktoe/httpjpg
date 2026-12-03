import type { ReactNode } from "react";
import { css, cx } from "styled-system/css";

import { Box } from "../box/box";

export type CalendarMark = "post" | "work";

export interface CalendarDay {
  iso: string;
  day: number;
  inMonth: boolean;
  today: boolean;
  marks: CalendarMark[];
}

export interface CalendarMonthProps {
  title: string;
  weekdays: string[];
  weeks: CalendarDay[][];
  selected: string | null;
  onSelect: (iso: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  children?: ReactNode;
}

export function CalendarMonth({
  title,
  weekdays,
  weeks,
  selected,
  onSelect,
  onPrevious,
  onNext,
  onToday,
  children,
}: CalendarMonthProps) {
  return (
    <Box data-calendar-month="" css={{ display: "flex", flexDirection: "column", bg: "#ffffff" }}>
      <Box
        css={{
          display: "grid",
          gridTemplateColumns: "auto 1fr auto",
          alignItems: "center",
          gap: "2",
          px: "0.5rem",
          py: "0.375rem",
          bg: "linear-gradient(to bottom, #f7f7f7, #e6e6e6)",
          borderBottom: "1px solid #c9c9c9",
        }}
      >
        <Box as="span" css={{ display: "flex" }}>
          <button
            type="button"
            aria-label="Previous month"
            onClick={onPrevious}
            className={SEGMENT_CLASS}
          >
            ◀
          </button>
          <button type="button" onClick={onToday} className={SEGMENT_CLASS}>
            Today
          </button>
          <button type="button" aria-label="Next month" onClick={onNext} className={SEGMENT_CLASS}>
            ▶
          </button>
        </Box>
        <Box
          as="h2"
          aria-live="polite"
          css={{ m: "0", fontSize: "0.8125rem", fontWeight: "bold", textAlign: "center" }}
        >
          {title}
        </Box>
        <span />
      </Box>
      <Box
        data-calendar-grid=""
        css={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "1px", bg: "#d8d8d8" }}
      >
        {weekdays.map((weekday) => (
          <Box
            key={weekday}
            aria-hidden="true"
            css={{
              py: "0.1875rem",
              color: "#6b6b6b",
              fontSize: "0.5625rem",
              textAlign: "center",
              textTransform: "uppercase",
              bg: "#f2f2f2",
            }}
          >
            {weekday}
          </Box>
        ))}
        {weeks.flat().map((day) => (
          <button
            key={day.iso}
            type="button"
            aria-pressed={day.iso === selected}
            aria-label={`${day.iso}${day.marks.length ? `, ${day.marks.length} ${day.marks.length === 1 ? "entry" : "entries"}` : ""}`}
            data-calendar-day={day.iso}
            data-today={day.today || undefined}
            data-out={day.inMonth ? undefined : ""}
            onClick={() => onSelect(day.iso)}
            className={cx(DAY_CLASS, day.iso === selected && SELECTED_CLASS)}
          >
            <span className={NUMBER_CLASS}>{day.day}</span>
            <span className={MARKS_CLASS}>
              {day.marks.slice(0, 3).map((mark, index) => (
                <span key={index} data-mark={mark} className={MARK_CLASS} />
              ))}
            </span>
          </button>
        ))}
      </Box>
      {children}
    </Box>
  );
}

const SEGMENT_CLASS = css({
  h: "1rem",
  px: "0.375rem",
  color: "#4a4a4a",
  fontSize: "0.5625rem",
  lineHeight: "1",
  bg: "linear-gradient(to bottom, #fefefe 0%, #f1f1f1 45%, #dedede 55%, #d2d2d2 100%)",
  border: "1px solid #858585",
  boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.95)",
  cursor: "pointer",
  "&:first-of-type": { borderRadius: "0.25rem 0 0 0.25rem" },
  "&:not(:first-of-type)": { borderLeft: "none" },
  "&:last-of-type": { borderRadius: "0 0.25rem 0.25rem 0" },
  _active: { bg: "linear-gradient(to bottom, #c4c4c4 0%, #d0d0d0 45%, #dadada 55%, #e6e6e6 100%)" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "1px" },
});

const DAY_CLASS = css({
  position: "relative",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  h: "2rem",
  p: "0.1875rem",
  color: "#1a1a1a",
  textAlign: "right",
  bg: "#ffffff",
  border: "none",
  cursor: "pointer",
  "&[data-out]": { color: "#a8a8a8", bg: "#f7f7f7" },
  "&[data-today]": { bg: "#e8f0fb" },
  _hover: { bg: "#f0f4fa" },
  _focusVisible: { outline: "2px solid #5b9dd9", outlineOffset: "-2px" },
});

const SELECTED_CLASS = css({
  color: "#ffffff !important",
  bg: "linear-gradient(to bottom, #6a9be0, #3a6fc4) !important",
});

const NUMBER_CLASS = css({
  fontSize: "0.625rem",
  fontWeight: "bold",
  lineHeight: "1",
  "[data-today] > &": { color: "#d6312b" },
  "[aria-pressed=true] > &": { color: "#ffffff" },
});

const MARKS_CLASS = css({ display: "flex", justifyContent: "flex-start", gap: "0.125rem" });

const MARK_CLASS = css({
  display: "block",
  w: "0.3125rem",
  h: "0.3125rem",
  bg: "#2f7de1",
  borderRadius: "full",
  boxShadow: "0 0 0 1px rgba(255, 255, 255, 0.8)",
  "&[data-mark=post]": { bg: "#f72585" },
});
