"use client";

import { useEffect, useState } from "react";
import { css } from "styled-system/css";

export function CalendarMiniature() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(now).toUpperCase();

  return (
    <span data-calendar-miniature="" className={FRAME_CLASS}>
      <span data-dock-target="" className={PAGE_CLASS}>
        <span className={MONTH_CLASS}>{month}</span>
        <span data-calendar-day-number="" className={DAY_CLASS}>
          {now.getDate()}
        </span>
      </span>
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const PAGE_CLASS = css({
  display: "flex",
  flexDirection: "column",
  w: "2.125rem",
  h: "2.25rem",
  bg: "linear-gradient(to bottom, #ffffff 60%, #ececec)",
  border: "1px solid #9a9a9a",
  borderRadius: "0.25rem",
  boxShadow:
    "0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35), 0 0.0625rem 0 0.0625rem #dcdcdc, 0 0.125rem 0 0.0625rem #c4c4c4",
  overflow: "hidden",
});

const MONTH_CLASS = css({
  display: "block",
  py: "0.0625rem",
  color: "#ffffff",
  fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: "0.4375rem",
  fontWeight: "bold",
  lineHeight: "1",
  letterSpacing: "0.05em",
  textAlign: "center",
  bg: "linear-gradient(to bottom, #f0625a, #c9241c)",
  borderBottom: "1px solid #8f1711",
  textShadow: "0 -1px 0 rgba(0, 0, 0, 0.3)",
});

const DAY_CLASS = css({
  display: "grid",
  flex: "1",
  placeItems: "center",
  color: "#1a1a1a",
  fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  fontSize: "1.125rem",
  fontWeight: "bold",
  lineHeight: "1",
  letterSpacing: "-0.04em",
});
