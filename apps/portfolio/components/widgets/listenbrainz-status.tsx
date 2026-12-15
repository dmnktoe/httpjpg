"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineGlyph,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { ListenbrainzTrack } from "@/lib/integrations/listenbrainz";

export interface ListenbrainzStatusProps {
  track: ListenbrainzTrack | null;
  total?: number | null;
  playCount?: number | null;
  loaded: boolean;
}

export function ListenbrainzStatus({
  track,
  total = null,
  playCount = null,
  loaded,
}: ListenbrainzStatusProps) {
  const openWindow = useDockOpener("jukebox");

  if (!track) {
    return loaded ? null : <FooterStatusLine label="listenbrainz" loading />;
  }

  return (
    <FooterStatusLine
      label="listenbrainz"
      onOpen={openWindow}
      openLabel="Open the jukebox"
      href={track.url}
      onClick={() =>
        trackOutboundClick({
          destination: "listenbrainz",
          href: track.url,
          label: `${track.artist} – ${track.title}`,
        })
      }
    >
      {track.image ? (
        <FooterStatusLineThumb src={track.image} />
      ) : (
        <FooterStatusLineGlyph glyph="♪" />
      )}
      <FooterStatusLineText live={track.nowPlaying}>{track.title}</FooterStatusLineText>
      <FooterStatusLineText dim maxWidth="140px">
        {track.artist}
      </FooterStatusLineText>
      {track.nowPlaying && (
        <FooterStatusLineText fixed aria-label="now playing" css={{ color: "accent.500" }}>
          ▶
        </FooterStatusLineText>
      )}
      {playCount !== null && (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed dim aria-label={`played ${playCount} times`}>
            {`×${playCount}`}
          </FooterStatusLineText>
        </>
      )}
      {total !== null && (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed dim aria-label={`${total} listens`}>
            {formatListenCount(total)}
          </FooterStatusLineText>
        </>
      )}
    </FooterStatusLine>
  );
}

function formatListenCount(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
