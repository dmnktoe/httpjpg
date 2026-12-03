import type { ActivityPoint, ActivityStat } from "@httpjpg/ui";

import { formatCodingTime } from "@/lib/integrations/wakatime";

export interface ActivityPayload {
  commits: Array<{ date: string; commits: number }> | null;
  coding: Array<{ date: string; seconds: number }> | null;
  profileUrl: string | null;
}

export function commitPoints(payload: ActivityPayload | null): ActivityPoint[] {
  return (payload?.commits ?? []).map((day) => ({ label: dayLabel(day.date), value: day.commits }));
}

export function codingPoints(payload: ActivityPayload | null): ActivityPoint[] {
  return (payload?.coding ?? []).map((day) => ({
    label: dayLabel(day.date),
    value: Math.round((day.seconds / 3600) * 10) / 10,
  }));
}

export function activityStats(payload: ActivityPayload | null): ActivityStat[] {
  const commits = payload?.commits ?? [];
  const coding = payload?.coding ?? [];
  const busiest = [...commits].sort((a, b) => b.commits - a.commits)[0];
  return [
    {
      label: "Commits",
      value: String(commits.reduce((sum, day) => sum + day.commits, 0)),
      color: "green",
    },
    { label: "Today", value: String(commits.at(-1)?.commits ?? 0) },
    { label: "Busiest", value: busiest?.commits ? dayLabel(busiest.date) : "—" },
    {
      label: "Coding",
      value: coding.length
        ? formatCodingTime(coding.reduce((sum, day) => sum + day.seconds, 0))
        : "—",
      color: "red",
    },
    { label: "Today", value: coding.length ? formatCodingTime(coding.at(-1)?.seconds ?? 0) : "—" },
  ];
}

export function dayLabel(date: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(
    day,
  );
  return `${weekday} ${day.getUTCDate()}`;
}
