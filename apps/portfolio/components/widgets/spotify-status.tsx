"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineGlyph,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { SpotifyTrackStatus } from "@/lib/integrations/spotify-status";

export interface SpotifyStatusProps {
  track: SpotifyTrackStatus | null;
  loaded: boolean;
}

export function SpotifyStatus({ track, loaded }: SpotifyStatusProps) {
  const openWindow = useDockOpener("now-playing");

  if (!track) {
    return loaded ? null : <FooterStatusLine label="spotify" loading />;
  }

  const href = track.url ?? undefined;

  return (
    <FooterStatusLine
      label="spotify"
      onOpen={openWindow}
      openLabel="Open now playing"
      href={href}
      onClick={
        href
          ? () =>
              trackOutboundClick({
                destination: "spotify",
                href,
                label: `${track.artist} – ${track.title}`,
              })
          : undefined
      }
    >
      {track.image ? (
        <FooterStatusLineThumb src={track.image} />
      ) : (
        <FooterStatusLineGlyph glyph="♪" />
      )}
      <FooterStatusLineText live={track.isPlaying}>{track.title}</FooterStatusLineText>
      <FooterStatusLineText dim maxWidth="140px">
        {track.artist}
      </FooterStatusLineText>
      {track.isPlaying ? (
        <FooterStatusLineText fixed aria-label="now playing" css={{ color: "accent.500" }}>
          ▶
        </FooterStatusLineText>
      ) : (
        <FooterStatusLineText fixed dim>
          paused
        </FooterStatusLineText>
      )}
    </FooterStatusLine>
  );
}
