import { type CrateRecord, RecordCrate } from "@httpjpg/ui/record-crate";
import { useState } from "react";

import preview from "#.storybook/preview";

/**
 * The Discogs crate, an object of its own, two slats nailed around a box
 * you look into: the newest addition stands in front, the next five lean
 * behind it, each a little differently, and an index card in a brass holder
 * on the crate names it. Hovering tips a sleeve forward (the front one lets its
 * disc slide out), a click on a sleeve behind flips to it, the wheel, the arrow
 * keys and the card's arrows flip through, and the front sleeve opens the
 * release on Discogs.
 */
const meta = preview.meta({
  title: "Widgets/RecordCrate",
  component: RecordCrate,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
});

const PALETTES = [
  ["#f72585", "#ffd166"],
  ["#1d3557", "#e63946"],
  ["#2a9d8f", "#f4f1de"],
  ["#111111", "#ff006e"],
  ["#ffbe0b", "#3a86ff"],
  ["#8338ec", "#06d6a0"],
  ["#e76f51", "#264653"],
  ["#f1faee", "#457b9d"],
  ["#ff595e", "#1982c4"],
  ["#6a4c93", "#ffca3a"],
];

function cover(index: number): string {
  const [ground, figure] = PALETTES[index % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${ground}"/><circle cx="${30 + index * 5}" cy="${40 + (index % 3) * 10}" r="${18 + (index % 4) * 4}" fill="${figure}"/><rect x="10" y="78" width="${40 + index * 3}" height="6" fill="${figure}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const RECORDS: CrateRecord[] = [
  ["Endtroducing.....", "DJ Shadow", "1996 · Vinyl LP"],
  ["Mezzanine", "Massive Attack", "1998 · Vinyl LP"],
  ["Selected Ambient Works 85–92", "Aphex Twin", "1992 · Vinyl LP"],
  ["Dummy", "Portishead", "1994 · Vinyl LP"],
  ["Music Has the Right to Children", "Boards of Canada", "1998 · Vinyl LP"],
  ["Since I Left You", "The Avalanches", "2000 · Vinyl LP"],
  ["Untrue", "Burial", "2007 · Vinyl LP"],
  ["Madvillainy", "Madvillain", "2004 · Vinyl LP"],
  ["Donuts", "J Dilla", "2006 · Vinyl LP"],
  ["Blank sleeve", "Unknown Artist", null],
].map(([title, artist, meta], index) => ({
  title: title as string,
  artist: artist as string,
  meta,
  cover: index === 9 ? null : cover(index),
  href: `https://www.discogs.com/release/${index + 1}`,
}));

function Crate({ records, loading }: { records: CrateRecord[]; loading?: boolean }) {
  const [index, setIndex] = useState(0);
  return <RecordCrate records={records} index={index} onIndexChange={setIndex} loading={loading} />;
}

function Desk({ children }: { children: React.ReactNode }) {
  return <div style={{ padding: 32, background: "#f3f0e8" }}>{children}</div>;
}

export const InTheCrate = meta.story({
  render: () => (
    <Desk>
      <Crate records={RECORDS} />
    </Desk>
  ),
});

export const Digging = meta.story({
  render: () => (
    <Desk>
      <Crate records={[]} loading />
    </Desk>
  ),
});
