"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { PsnTrophy } from "@/lib/integrations/psn-trophies";

export interface TrophyStatusProps {
  trophy: PsnTrophy | null;
  avatar?: string | null;
  loaded: boolean;
}

export function TrophyStatus({ trophy, avatar, loaded }: TrophyStatusProps) {
  const openWindow = useDockOpener("psn");

  if (!trophy) {
    return loaded ? null : <FooterStatusLine label="psn" loading />;
  }

  return (
    <FooterStatusLine
      label="psn"
      onOpen={openWindow}
      openLabel="Open the trophy card"
      href={trophy.url}
      onClick={() =>
        trackOutboundClick({
          destination: "psn",
          href: trophy.url,
          label: `${trophy.name} — ${trophy.game}`,
        })
      }
    >
      {avatar && <FooterStatusLineThumb src={avatar} size="4" shape="circle" />}
      {trophy.image && (
        <FooterStatusLineThumb src={trophy.image} size="4" shape="square" fit="contain" />
      )}
      <FooterStatusLineThumb
        src={`/images/trophies/${trophy.type}.png`}
        alt={`${trophy.type} trophy`}
        size="3"
        shape="square"
        fit="contain"
      />
      <FooterStatusLineText>{trophy.name}</FooterStatusLineText>
      <FooterStatusLineSeparator />
      <FooterStatusLineText maxWidth="160px" dim>
        {trophy.game}
      </FooterStatusLineText>
    </FooterStatusLine>
  );
}
