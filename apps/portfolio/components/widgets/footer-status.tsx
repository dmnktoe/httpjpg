"use client";

import { AsciiSpinner } from "@httpjpg/ui";
import { Fragment, type ReactNode, useId, useState } from "react";
import { css } from "styled-system/css";

import { steamLine } from "@/lib/integrations/steam-game";
import type { WidgetStatus } from "@/lib/queries/widget-status";
import { orderStatusLines } from "@/lib/status-order";
import { useWidgetData } from "@/lib/use-widget-data";

import { DiscogsStatus } from "./discogs-status";
import { type DiscordPresence, DiscordStatus } from "./discord-status";
import { GithubStatus } from "./github-status";
import { LetterboxdStatus } from "./letterboxd-status";
import { ListenbrainzStatus } from "./listenbrainz-status";
import { RedditStatus } from "./reddit-status";
import { SchalkeStatus } from "./schalke-status";
import { SpotifyStatus } from "./spotify-status";
import { SteamStatus } from "./steam-status";
import { TrophyStatus } from "./trophy-status";
import { WakatimeStatus } from "./wakatime-status";
import { XStatus } from "./x-status";
import { YoutubeStatus } from "./youtube-status";

export interface FooterStatusProps {
  discordEnabled?: boolean;
  letterboxdEnabled?: boolean;
  discogsEnabled?: boolean;
  listenbrainzEnabled?: boolean;
  spotifyEnabled?: boolean;
  steamEnabled?: boolean;
  youtubeEnabled?: boolean;
  githubEnabled?: boolean;
  redditEnabled?: boolean;
  xEnabled?: boolean;
  trophiesEnabled?: boolean;
  schalkeEnabled?: boolean;
  wakatimeEnabled?: boolean;
}

const DISCORD_POLL_MS = 30_000;
const STATUS_POLL_MS = 60_000;

const VISIBLE_LINES = 3;

export function FooterStatus({
  discordEnabled = false,
  letterboxdEnabled = false,
  discogsEnabled = false,
  listenbrainzEnabled = false,
  spotifyEnabled = false,
  steamEnabled = false,
  youtubeEnabled = false,
  githubEnabled = false,
  redditEnabled = false,
  xEnabled = false,
  trophiesEnabled = false,
  schalkeEnabled = false,
  wakatimeEnabled = false,
}: FooterStatusProps) {
  const wantsStatus =
    letterboxdEnabled ||
    discogsEnabled ||
    listenbrainzEnabled ||
    spotifyEnabled ||
    steamEnabled ||
    youtubeEnabled ||
    githubEnabled ||
    redditEnabled ||
    xEnabled ||
    trophiesEnabled ||
    schalkeEnabled ||
    wakatimeEnabled;

  const status = useWidgetData<WidgetStatus>("/api/status", {
    pollMs: STATUS_POLL_MS,
    enabled: wantsStatus,
  });
  const discord = useWidgetData<DiscordPresence>("/api/discord", {
    pollMs: DISCORD_POLL_MS,
    enabled: discordEnabled,
  });

  const steam = status.data?.steam ? steamLine(status.data.steam) : null;
  const track = status.data?.listenbrainz?.tracks?.[0] ?? null;
  const schalke = status.data?.schalke ?? null;
  const schalkeDate = schalke?.fixture?.playedAt ?? schalke?.upcoming?.kickoff ?? null;

  const lines = [
    {
      key: "discord",
      enabled: discordEnabled,
      isLive: Boolean(discord.data?.status && discord.data.status !== "offline"),
      date: null,
      hasContent: true,
      node: <DiscordStatus presence={discord.data} loaded={discord.loaded} />,
    },
    {
      key: "letterboxd",
      enabled: letterboxdEnabled,
      isLive: false,
      date: status.data?.letterboxd?.films?.[0]?.watchedDate ?? null,
      hasContent: Boolean(status.data?.letterboxd?.films?.[0]),
      node: (
        <LetterboxdStatus
          film={status.data?.letterboxd?.films?.[0] ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "discogs",
      enabled: discogsEnabled,
      isLive: false,
      date: status.data?.discogs?.releases?.[0]?.addedAt ?? null,
      hasContent: Boolean(status.data?.discogs?.releases?.[0]),
      node: (
        <DiscogsStatus
          release={status.data?.discogs?.releases?.[0] ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "listenbrainz",
      enabled: listenbrainzEnabled,
      isLive: track?.nowPlaying ?? false,
      date: track?.listenedAt ?? null,
      hasContent: Boolean(track),
      node: (
        <ListenbrainzStatus
          track={track}
          total={status.data?.listenbrainz?.total ?? null}
          playCount={status.data?.listenbrainz?.playCount ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "spotify",
      enabled: spotifyEnabled,
      isLive: status.data?.spotify?.isPlaying ?? false,
      date: null,
      hasContent: Boolean(status.data?.spotify),
      node: <SpotifyStatus track={status.data?.spotify ?? null} loaded={status.loaded} />,
    },
    {
      key: "steam",
      enabled: steamEnabled,
      isLive: steam?.kind === "playing",
      date: steam?.game?.lastPlayedAt ?? null,
      hasContent: Boolean(steam),
      node: <SteamStatus status={status.data?.steam ?? null} loaded={status.loaded} />,
    },
    {
      key: "youtube",
      enabled: youtubeEnabled,
      isLive: false,
      date: status.data?.youtube?.videos?.[0]?.publishedAt ?? null,
      hasContent: Boolean(status.data?.youtube?.channel && status.data.youtube.videos?.[0]),
      node: (
        <YoutubeStatus
          channel={status.data?.youtube?.channel ?? null}
          video={status.data?.youtube?.videos?.[0] ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "github",
      enabled: githubEnabled,
      isLive: false,
      date: status.data?.github?.activity?.[0]?.createdAt ?? null,
      hasContent: Boolean(status.data?.github?.profile && status.data.github.activity?.[0]),
      node: (
        <GithubStatus
          profile={status.data?.github?.profile ?? null}
          activity={status.data?.github?.activity?.[0] ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "reddit",
      enabled: redditEnabled,
      isLive: false,
      date: null,
      hasContent: Boolean(status.data?.reddit),
      node: <RedditStatus reddit={status.data?.reddit ?? null} loaded={status.loaded} />,
    },
    {
      key: "x",
      enabled: xEnabled,
      isLive: false,
      date: status.data?.x?.posts?.[0]?.createdAt ?? null,
      hasContent: Boolean(status.data?.x?.profile && status.data.x.posts?.[0]),
      node: (
        <XStatus
          profile={status.data?.x?.profile ?? null}
          post={status.data?.x?.posts?.[0] ?? null}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "trophies",
      enabled: trophiesEnabled,
      isLive: false,
      date: status.data?.trophies?.trophies?.[0]?.earnedAt ?? null,
      hasContent: Boolean(status.data?.trophies?.trophies?.[0]),
      node: (
        <TrophyStatus
          trophy={status.data?.trophies?.trophies?.[0] ?? null}
          avatar={status.data?.trophies?.avatar}
          loaded={status.loaded}
        />
      ),
    },
    {
      key: "schalke",
      enabled: schalkeEnabled,
      isLive: false,
      date: schalkeDate,
      hasContent: Boolean(schalke && (schalke.fixture || schalke.upcoming || schalke.standing)),
      node: <SchalkeStatus status={status.data?.schalke ?? null} loaded={status.loaded} />,
    },
    {
      key: "wakatime",
      enabled: wakatimeEnabled,
      isLive: false,
      date: null,
      hasContent: Boolean(status.data?.wakatime),
      node: <WakatimeStatus week={status.data?.wakatime ?? null} loaded={status.loaded} />,
    },
  ];

  function isLoaded(key: string): boolean {
    return key === "discord" ? discord.loaded : status.loaded;
  }

  const shown = orderStatusLines(
    lines.filter((line) => line.enabled && (line.hasContent || !isLoaded(line.key))),
  );
  const head = shown.slice(0, VISIBLE_LINES);
  const rest = shown.slice(VISIBLE_LINES);
  const isSettled = rest.every((line) => isLoaded(line.key));

  return (
    <>
      {head.map((line) => (
        <Fragment key={line.key}>{line.node}</Fragment>
      ))}
      <FooterStatusMore count={rest.length} isSettled={isSettled}>
        {rest.map((line) => (
          <Fragment key={line.key}>{line.node}</Fragment>
        ))}
      </FooterStatusMore>
    </>
  );
}

interface FooterStatusMoreProps {
  count: number;
  isSettled: boolean;
  children: ReactNode;
}

function FooterStatusMore({ count, isSettled, children }: FooterStatusMoreProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const panelId = `footer-status-more-${useId().replace(/:/g, "")}`;

  if (count === 0) {
    return null;
  }

  return (
    <>
      <div id={panelId} hidden={!isExpanded} className={panelClass}>
        {children}
      </div>
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => setIsExpanded((value) => !value)}
        className={toggleClass}
      >
        {toggleLabel(isExpanded, isSettled ? count : null)}
      </button>
    </>
  );
}

function toggleLabel(isExpanded: boolean, count: number | null): ReactNode {
  if (isExpanded) {
    return "[ − less ]";
  }
  if (count === null) {
    return (
      <>
        [ +{" "}
        <span aria-hidden="true">
          <AsciiSpinner />
        </span>{" "}
        more ]
      </>
    );
  }
  return `[ + ${count} more ]`;
}

const panelClass = css({ display: "contents" });

const toggleClass = css({
  minHeight: "5",
  px: "0",
  color: "inherit",
  opacity: 50,
  fontFamily: "mono",
  fontSize: "xs",
  bg: "transparent",
  border: "none",
  transitionProperty: "opacity",
  transitionDuration: "fast",
  cursor: "pointer",
  _hover: { opacity: 80 },
  _focusVisible: { outline: "2px solid", outlineColor: "primary.500", outlineOffset: "2px" },
});
