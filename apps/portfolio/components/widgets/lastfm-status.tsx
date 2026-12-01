"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineGlyph,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import type { LastfmScrobbles, LastfmTrack } from "@/lib/integrations/lastfm";

export interface LastfmStatusProps {
  track: LastfmTrack | null;
  total?: number | null;
  /** How often this track was played: `×12`. */
  playCount?: number | null;
  source?: LastfmScrobbles["source"];
  loaded: boolean;
}

function formatScrobbleCount(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function LastfmStatus({
  track,
  total = null,
  playCount = null,
  source = "lastfm",
  loaded,
}: LastfmStatusProps) {
  const label = source === "listenbrainz" ? "listenbrainz" : "last.fm";
  if (!track) {
    return loaded ? null : <FooterStatusLine label={label} loading />;
  }

  return (
    <FooterStatusLine
      label={label}
      href={track.url}
      onClick={() =>
        trackOutboundClick({
          destination: source,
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
      {track.loved && (
        <FooterStatusLineText fixed aria-label="loved" css={{ color: "accent.500", opacity: 80 }}>
          ♥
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
          <FooterStatusLineText fixed dim aria-label={`${total} scrobbles`}>
            {formatScrobbleCount(total)}
          </FooterStatusLineText>
        </>
      )}
    </FooterStatusLine>
  );
}
