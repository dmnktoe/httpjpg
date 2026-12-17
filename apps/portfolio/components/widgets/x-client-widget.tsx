"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import { FloatingWidget, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { TweetTimeline, type TweetTimelinePost } from "@httpjpg/ui/tweet-timeline";
import { lazy, useEffect } from "react";

import { useDockItem } from "@/components/providers/dock-provider";
import { FLOATING_QUERY } from "@/lib/floating-query";
import type { XTimeline } from "@/lib/integrations/x-posts";
import { useWidgetData } from "@/lib/use-widget-data";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";
import { isUnread, markXRead, newestPostTime, useXReadMark } from "@/lib/x-read-mark";

const BirdMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.BirdMiniature,
  })),
);

const POLL_MS = 900_000;
const READ_DELAY_MS = 2500;
const minimizedFlag = createVisitFlag("httpjpg:x-client-minimized", true);

export function XClientWidget() {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const enabled = mounted && floating;
  const timeline = useWidgetData<XTimeline>("/api/x", { pollMs: POLL_MS, enabled });
  const readMark = useXReadMark();
  const posts = timeline.data?.posts ?? [];
  const unread = posts.filter((post) => isUnread(post.createdAt, readMark)).length;
  const newest = newestPostTime(posts);
  const dock = useDockItem({
    id: "x-client",
    label: "tweets",
    openLabel: "Open the tweets window again",
    tile: <BirdMiniature unread={unread} />,
    minimized,
    enabled,
    getWindow: () => document.querySelector<HTMLElement>("[data-x-client-window]"),
    getFocusTarget: () =>
      document.querySelector<HTMLElement>("[data-x-client-window] [data-tweet-minimize]"),
    setMinimized: minimizedFlag.write,
  });

  useEffect(() => {
    if (!enabled || dock.hidden || !newest) {
      return;
    }
    const timer = setTimeout(() => markXRead(newest), READ_DELAY_MS);
    return () => clearTimeout(timer);
  }, [enabled, dock.hidden, newest]);

  if (!mounted || !floating) {
    return null;
  }

  const profile = timeline.data?.profile;
  // While loading or on a refusal there is no profile: link nowhere rather than to x.com/x.
  const handle = profile?.username;
  const profileHref = handle ? `https://x.com/${handle}` : undefined;
  const items: TweetTimelinePost[] = posts.map((post) => ({
    id: post.id,
    text: post.text,
    href: post.url,
    createdAt: post.createdAt,
    unread: isUnread(post.createdAt, readMark),
    quote: post.isQuote,
    media: post.hasMedia,
  }));

  return (
    <FloatingWidget
      data-x-client-window=""
      data-dock-window=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "6.5rem",
        left: "calc(50% + 4rem)",
        zIndex: "widget",
        w: "20rem",
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <TweetTimeline
        name={profile?.name ?? handle ?? "X"}
        handle={handle}
        profileHref={profileHref}
        avatarSrc={profile?.photo}
        followers={profile?.followerCount}
        posts={items}
        loading={!timeline.loaded}
        onPostOpen={(post) =>
          trackOutboundClick({ destination: "x", href: post.href, label: post.text })
        }
        onProfileOpen={
          profileHref
            ? () => trackOutboundClick({ destination: "x", href: profileHref, label: `@${handle}` })
            : undefined
        }
        onMinimize={dock.minimize}
        onClose={() => minimizedFlag.write(true)}
      />
    </FloatingWidget>
  );
}
