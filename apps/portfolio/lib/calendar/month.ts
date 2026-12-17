import type { CalendarDay, CalendarMark } from "@httpjpg/ui";

export interface CalendarEntry {
  /** A day (`YYYY-MM-DD`) that stays put in every zone, or an instant (`…Z`) that lands on the visitor's day. */
  at: string;
  title: string;
  href: string;
  kind: CalendarMark;
  external: boolean;
}

export interface DatedEntry extends CalendarEntry {
  /** The visitor's day (`YYYY-MM-DD`) the entry falls on. */
  date: string;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function monthWeeks(
  year: number,
  month: number,
  entries: DatedEntry[],
  todayIso: string,
): CalendarDay[][] {
  const first = new Date(Date.UTC(year, month, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const start = new Date(Date.UTC(year, month, 1 - lead));
  const marks = new Map<string, CalendarMark[]>();
  for (const entry of entries) {
    marks.set(entry.date, [...(marks.get(entry.date) ?? []), entry.kind]);
  }

  const weeks: CalendarDay[][] = [];
  for (let week = 0; week < 6; week += 1) {
    const days: CalendarDay[] = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + week * 7 + weekday);
      const iso = date.toISOString().slice(0, 10);
      days.push({
        iso,
        day: date.getUTCDate(),
        inMonth: date.getUTCMonth() === month,
        today: iso === todayIso,
        marks: marks.get(iso) ?? [],
      });
    }
    weeks.push(days);
  }
  return weeks;
}

export function entriesOn(entries: DatedEntry[], iso: string): DatedEntry[] {
  return entries.filter((entry) => entry.date === iso);
}

// Runs in the browser: an instant's day depends on the visitor's time zone.
export function datedEntries(entries: CalendarEntry[]): DatedEntry[] {
  return entries
    .map((entry) => ({ ...entry, date: entryDay(entry.at) }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function entryDay(at: string): string {
  if (ISO_DAY.test(at)) {
    return at;
  }
  const date = new Date(at);
  return Number.isNaN(date.getTime()) ? at.slice(0, 10) : localIso(date);
}

export function localIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function monthTitle(year: number, month: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month, 1)));
}

export function shiftMonth(
  year: number,
  month: number,
  by: number,
): { year: number; month: number } {
  const date = new Date(Date.UTC(year, month + by, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}
