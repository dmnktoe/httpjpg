import { postHeadline, postTrackLabel } from "@/lib/feed/schema";
import type { FeedPostEntry } from "@/lib/queries/feed";
import type { WorkItem } from "@/lib/queries/work";

import type { CalendarEntry } from "./month";

export function calendarEntries(works: WorkItem[], posts: FeedPostEntry[]): CalendarEntry[] {
  const workEntries = works.flatMap((work) => {
    const at = isoDay(work.date);
    return at && !work.isDraft
      ? [
          {
            at,
            title: work.title,
            href: work.isExternal ? work.slug : `/work/${work.slug}`,
            kind: "work" as const,
            external: work.isExternal,
          },
        ]
      : [];
  });
  const postEntries = posts.flatMap((post) => {
    const at = postInstant(post.content.date);
    return at
      ? [
          {
            at,
            title: postHeadline(post.content.caption) ?? postTrackLabel(post.content) ?? "A post",
            href: post.href,
            kind: "post" as const,
            external: false,
          },
        ]
      : [];
  });
  return [...workEntries, ...postEntries].sort((a, b) => b.at.localeCompare(a.at));
}

// A work's date is a day; a post's is the moment it went up, which Storyblok keeps in UTC.
function isoDay(date: string | undefined): string | null {
  const match = date?.match(/^(\d{4}-\d{2}-\d{2})/);
  return match?.[1] ?? null;
}

function postInstant(date: string | undefined): string | null {
  const match = date?.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
  if (!match?.[1]) {
    return null;
  }
  return match[2] ? `${match[1]}T${match[2]}:00Z` : match[1];
}
