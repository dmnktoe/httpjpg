"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { DiscogsRelease } from "@/lib/integrations/discogs";

export interface DiscogsStatusProps {
  release: DiscogsRelease | null;
  loaded: boolean;
}

export function DiscogsStatus({ release, loaded }: DiscogsStatusProps) {
  const openWindow = useDockOpener("record-crate");

  if (!release) {
    return loaded ? null : <FooterStatusLine label="discogs" loading />;
  }

  return (
    <FooterStatusLine
      label="discogs"
      onOpen={openWindow}
      openLabel="Open the record crate"
      href={release.url}
      onClick={() =>
        trackOutboundClick({
          destination: "discogs",
          href: release.url,
          label: `${release.artist} — ${release.title}`,
        })
      }
    >
      {release.thumb && <FooterStatusLineThumb src={release.thumb} aspect="auto" />}
      <FooterStatusLineText maxWidth="240px">
        {release.artist} — {release.title}
      </FooterStatusLineText>
      {release.year && (
        <FooterStatusLineText fixed dim>
          {release.year}
        </FooterStatusLineText>
      )}
      {release.format && (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed dim>
            {release.format}
          </FooterStatusLineText>
        </>
      )}
    </FooterStatusLine>
  );
}
