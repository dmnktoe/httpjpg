"use client";

import {
  Box,
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
} from "@httpjpg/ui";

import type { VisitorCount } from "@/lib/integrations/umami";
import { useWidgetData } from "@/lib/use-widget-data";

/** A classic hit counter: every visitor so far, in seven odometer digits. */
export function VisitorsCounter() {
  const { data } = useWidgetData<VisitorCount>("/api/visitors");

  if (typeof data?.visitors !== "number") {
    return null;
  }

  const digits = String(Math.max(0, Math.floor(data.visitors)))
    .padStart(DIGITS, "0")
    .split("");

  return (
    <FooterStatusLine label="visitors">
      <Box as="span" css={{ srOnly: true }}>{`${data.visitors} visitors so far`}</Box>
      <Box
        as="span"
        aria-hidden="true"
        data-visitors-counter=""
        css={{ display: "inline-flex", flexShrink: 0, gap: "1px" }}
      >
        {digits.map((digit, index) => (
          <Box
            // Positions never move, so the index is the digit's identity.
            key={index}
            as="span"
            css={{
              minW: "0.75em",
              px: "0.5",
              color: "white",
              textAlign: "center",
              bg: "black",
              border: "1px solid",
              borderColor: "pageBorder",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {digit}
          </Box>
        ))}
      </Box>
      {data.online ? (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed live>{`${data.online} online`}</FooterStatusLineText>
        </>
      ) : null}
    </FooterStatusLine>
  );
}

const DIGITS = 7;
