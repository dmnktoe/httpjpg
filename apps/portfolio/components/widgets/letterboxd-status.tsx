"use client";

import { trackOutboundClick } from "@httpjpg/analytics";
import {
  FooterStatusLine,
  FooterStatusLineSeparator,
  FooterStatusLineText,
  FooterStatusLineThumb,
} from "@httpjpg/ui";

import { useDockOpener } from "@/components/providers/dock-provider";
import type { LetterboxdFilm } from "@/lib/integrations/letterboxd";

export interface LetterboxdStatusProps {
  film: LetterboxdFilm | null;
  loaded: boolean;
}

function formatRating(rating: number): string {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? "½" : "";
  return "★".repeat(full) + half;
}

export function LetterboxdStatus({ film, loaded }: LetterboxdStatusProps) {
  const openWindow = useDockOpener("video-store");

  if (!film) {
    return loaded ? null : <FooterStatusLine label="letterboxd" loading />;
  }

  return (
    <FooterStatusLine
      label="letterboxd"
      onOpen={openWindow}
      openLabel="Open the video store"
      href={film.url}
      onClick={() =>
        trackOutboundClick({
          destination: "letterboxd",
          href: film.url,
          label: film.year ? `${film.title} (${film.year})` : film.title,
        })
      }
    >
      {film.poster && <FooterStatusLineThumb src={film.poster} aspect="auto" />}
      <FooterStatusLineText>{film.title}</FooterStatusLineText>
      {film.year && (
        <FooterStatusLineText fixed dim>
          {film.year}
        </FooterStatusLineText>
      )}
      {film.liked && (
        <FooterStatusLineText fixed aria-label="liked" css={{ color: "accent.500", opacity: 80 }}>
          ♥
        </FooterStatusLineText>
      )}
      {film.rating !== null && (
        <>
          <FooterStatusLineSeparator />
          <FooterStatusLineText fixed>{formatRating(film.rating)}</FooterStatusLineText>
        </>
      )}
    </FooterStatusLine>
  );
}
