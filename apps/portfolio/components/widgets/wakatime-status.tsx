"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineGlyph,
  FooterStatusLineSeparator,
  FooterStatusLineText,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import { formatCodingTime, type WakatimeWeek } from "@/lib/integrations/wakatime";

export interface WakatimeStatusProps {
  week: WakatimeWeek | null;
  loaded: boolean;
}

export function WakatimeStatus({ week, loaded }: WakatimeStatusProps) {
  const openWindow = useDockOpener("activity-monitor");

  if (!week) {
    return loaded ? null : <FooterStatusLine label="wakatime" loading />;
  }

  const time = formatCodingTime(week.totalSeconds);
  const href = week.profileUrl ?? undefined;

  return (
    <FooterStatusLine
      label="wakatime"
      onOpen={openWindow}
      openLabel="Open the activity monitor"
      href={href}
      onClick={
        href ? () => trackOutboundClick({ destination: "wakatime", href, label: time }) : undefined
      }
    >
      <FooterStatusLineGlyph glyph="⌨" />
      <FooterStatusLineText fixed aria-label={`${time} coded in the last 7 days`}>
        {time}
      </FooterStatusLineText>
      <FooterStatusLineText fixed dim>
        / 7d
      </FooterStatusLineText>
      {week.topLanguage && (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText dim maxWidth="140px">
            {week.topLanguage}
          </FooterStatusLineText>
        </>
      )}
    </FooterStatusLine>
  );
}
