import { postHeadline, postTrackLabel } from "@/lib/feed/schema";
import type { FeedPostEntry } from "@/lib/queries/feed";
import type { WorkItem } from "@/lib/queries/work";

import type { CalendarEntry } from "./month";

export function calendarEntries(works: WorkItem[], posts: FeedPostEntry[]): CalendarEntry[] {
  const workEntries = works.flatMap((work) => {
    const date = isoDay(work.date);
    return date && !work.isDraft
      ? [
          {
            date,
            title: work.title,
            href: work.isExternal ? work.slug : `/work/${work.slug}`,
            kind: "work" as const,
            external: work.isExternal,
          },
        ]
      : [];
  });
  const postEntries = posts.flatMap((post) => {
    const date = isoDay(post.content.date);
    return date
      ? [
          {
            date,
            title: postHeadline(post.content.caption) ?? postTrackLabel(post.content) ?? "A post",
            href: post.href,
            kind: "post" as const,
            external: false,
          },
        ]
      : [];
  });
  return [...workEntries, ...postEntries].sort((a, b) => b.date.localeCompare(a.date));
}

function isoDay(date: string | undefined): string | null {
  const match = date?.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] ?? null;
}
