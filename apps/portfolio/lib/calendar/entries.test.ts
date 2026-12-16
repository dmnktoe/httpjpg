import type { SbPostData } from "@httpjpg/storyblok-utils";

import type { FeedPostEntry } from "@/lib/queries/feed";
import type { WorkItem } from "@/lib/queries/work";

import { calendarEntries } from "./entries";

function work(overrides: Partial<WorkItem>): WorkItem {
  return { id: "w", slug: "sync", title: "Sync", isDraft: false, isExternal: false, ...overrides };
}

function post(content: Partial<SbPostData>, href = "/feed/a"): FeedPostEntry {
  return { id: href, href, content: { _uid: href, component: "post", ...content } as SbPostData };
}

describe("calendarEntries", () => {
  it("puts published work and posts on their days, newest first", () => {
    const entries = calendarEntries(
      [
        work({ date: "2025-04-12 00:00" }),
        work({
          slug: "https://healform.de",
          title: "Healform",
          isExternal: true,
          date: "2026-01-02",
        }),
        work({ slug: "wip", isDraft: true, date: "2026-02-02" }),
        work({ slug: "undated" }),
      ],
      [
        post({ date: "2026-12-01 23:30", caption: "Dump\nmore" }),
        post(
          {
            date: "2026-11-01",
            music: [
              { _uid: "m", component: "music_player", src: "x", title: "Song", artist: "Band" },
            ] as never,
          },
          "/feed/b",
        ),
        post({ caption: "no date" }, "/feed/c"),
      ],
    );

    expect(entries).toEqual([
      {
        at: "2026-12-01T23:30:00Z",
        title: "Dump",
        href: "/feed/a",
        kind: "post",
        external: false,
      },
      { at: "2026-11-01", title: "Song — Band", href: "/feed/b", kind: "post", external: false },
      {
        at: "2026-01-02",
        title: "Healform",
        href: "https://healform.de",
        kind: "work",
        external: true,
      },
      { at: "2025-04-12", title: "Sync", href: "/work/sync", kind: "work", external: false },
    ]);
  });
});
