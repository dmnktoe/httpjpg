import { type DvdFilm, DvdStack } from "@httpjpg/ui/dvd-stack";
import { useState } from "react";

import preview from "#.storybook/preview";

/**
 * The Letterboxd video store, a little wall shelf of its own: the film in
 * hand stands as a DVD case, the latest ones lie beside it as a pile of
 * spines, newest on top, and a rental slip tucked under the shelf names it.
 * Clicking a spine takes that film out, the wheel, the arrow keys and the
 * slip's arrows step through, and the case opens the film's entry on
 * Letterboxd. Hovering the case swings its cover open over the disc in its
 * tray.
 */
const meta = preview.meta({
  title: "Widgets/DvdStack",
  component: DvdStack,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
});

const PALETTES = [
  ["#0b3d5c", "#f4a259"],
  ["#2b0f2e", "#e94560"],
  ["#1d1d1d", "#f5f5f5"],
  ["#6b2d0f", "#ffd166"],
  ["#0f5132", "#b7e4c7"],
  ["#14213d", "#fca311"],
  ["#3d0c11", "#ff9f1c"],
  ["#22223b", "#9a8c98"],
];

function poster(index: number): string {
  const [ground, figure] = PALETTES[index % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 120"><rect width="80" height="120" fill="${ground}"/><circle cx="${24 + index * 5}" cy="${46 + (index % 3) * 8}" r="${16 + (index % 4) * 3}" fill="${figure}"/><rect x="8" y="96" width="${44 + index * 3}" height="5" fill="${figure}"/><rect x="8" y="104" width="30" height="3" fill="${figure}" opacity="0.6"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const FILMS: DvdFilm[] = [
  {
    title: "Perfect Days",
    year: "2023",
    rating: 4.5,
    liked: true,
    watched: "2 Dec",
  },
  { title: "Anatomy of a Fall", year: "2023", rating: 4, watched: "29 Nov" },
  {
    title: "Paris, Texas",
    year: "1984",
    rating: 5,
    liked: true,
    rewatch: true,
    watched: "24 Nov",
  },
  { title: "Past Lives", year: "2023", rating: 3.5, watched: "20 Nov" },
  { title: "The Zone of Interest", year: "2023", rating: 4, watched: "14 Nov" },
  {
    title: "Aftersun",
    year: "2022",
    rating: 4.5,
    liked: true,
    watched: "9 Nov",
  },
  {
    title: "In the Mood for Love",
    year: "2000",
    rating: 5,
    rewatch: true,
    watched: "1 Nov",
  },
  { title: "Untitled short", year: null, rating: null, watched: "28 Oct" },
].map((film, index) => ({
  ...film,
  poster: index === 7 ? null : poster(index),
  href: `https://letterboxd.com/film/${index + 1}/`,
}));

function Store({ films, loading }: { films: DvdFilm[]; loading?: boolean }) {
  const [index, setIndex] = useState(0);
  return <DvdStack films={films} index={index} onIndexChange={setIndex} loading={loading} />;
}

function Desk({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: 32, background: "#f3f0e8" }}>{children}</div>;
}

export const OnTheShelf = meta.story({
  render: () => (
    <Desk>
      <Store films={FILMS} />
    </Desk>
  ),
});

export const Rewinding = meta.story({
  render: () => (
    <Desk>
      <Store films={[]} loading />
    </Desk>
  ),
});
