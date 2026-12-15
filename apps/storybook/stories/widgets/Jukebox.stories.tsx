import { Jukebox, type JukeboxChart, type JukeboxKind, type JukeboxRange } from "@httpjpg/ui";
import { useState } from "react";

import preview from "#.storybook/preview";

/**
 * The ListenBrainz charts as a jukebox, an object of its own: colour tubes in
 * a chrome arch around dark glass, where the number one album turns as the
 * label of a record and a backlit marquee names the number one. Two rows of
 * push keys pick the range (week, month, all time) and the chart (artists,
 * albums, tracks) — a range without plays cannot be pressed — and the top
 * eight stand on title strips that open their MusicBrainz page. The grille
 * glows with the listens per day, and a brass plate leads to the profile.
 */
const meta = preview.meta({
  title: "Widgets/Jukebox",
  component: Jukebox,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
});

const COVER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#1d3557"/><circle cx="40" cy="44" r="26" fill="#e63946"/><rect x="10" y="78" width="52" height="6" fill="#f1faee"/></svg>',
)}`;

const ARTISTS = [
  "Massive Attack",
  "Burial",
  "Boards of Canada",
  "Portishead",
  "Aphex Twin",
  "DJ Shadow",
  "The Avalanches",
  "Madvillain",
];

const ALBUMS = [
  "Mezzanine",
  "Untrue",
  "Music Has the Right to Children",
  "Dummy",
  "Selected Ambient Works 85–92",
  "Endtroducing.....",
  "Since I Left You",
  "Madvillainy",
];

const TRACKS = [
  "Teardrop",
  "Archangel",
  "Roygbiv",
  "Glory Box",
  "Xtal",
  "Midnight in a Perfect World",
  "Frontier Psychiatrist",
  "All Caps",
];

function chart(scale: number, days: number): JukeboxChart {
  return {
    artists: ARTISTS.map((name, index) => ({
      name,
      count: (48 - index * 5) * scale,
      href: `https://musicbrainz.org/artist/${index}`,
    })),
    releases: ALBUMS.map((name, index) => ({
      name,
      artist: ARTISTS[index],
      count: (31 - index * 3) * scale,
      href: index === 3 ? null : `https://musicbrainz.org/release/${index}`,
    })),
    recordings: TRACKS.map((name, index) => ({
      name,
      artist: ARTISTS[index],
      count: (14 - index) * scale,
      href: `https://musicbrainz.org/recording/${index}`,
    })),
    activity: Array.from({ length: days }, (_, index) => ({
      label: `Day ${index + 1}`,
      count: Math.round((Math.sin(index * 1.3) + 1.2) * 14 * scale),
    })),
    cover: COVER,
  };
}

const EMPTY: JukeboxChart = { artists: [], releases: [], recordings: [], activity: [] };

const CHARTS: Record<JukeboxRange, JukeboxChart> = {
  week: chart(1, 7),
  month: chart(3, 14),
  allTime: EMPTY,
};

function Box({
  charts,
  loading,
}: {
  charts: Record<JukeboxRange, JukeboxChart> | null;
  loading?: boolean;
}) {
  const [range, setRange] = useState<JukeboxRange>("week");
  const [kind, setKind] = useState<JukeboxKind>("artists");
  return (
    <div style={{ width: "19rem" }}>
      <Jukebox
        charts={charts}
        range={range}
        kind={kind}
        onRangeChange={setRange}
        onKindChange={setKind}
        profileHref="https://listenbrainz.org/user/httpjpg/"
        loading={loading}
      />
    </div>
  );
}

function Diner({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: 32, background: "#f3f0e8" }}>{children}</div>;
}

export const Playing = meta.story({
  render: () => (
    <Diner>
      <Box charts={CHARTS} />
    </Diner>
  ),
});

export const WarmingUp = meta.story({
  render: () => (
    <Diner>
      <Box charts={null} loading />
    </Diner>
  ),
});

export const NothingCounted = meta.story({
  render: () => (
    <Diner>
      <Box charts={{ week: EMPTY, month: EMPTY, allTime: EMPTY }} />
    </Diner>
  ),
});
