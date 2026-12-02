import type { PetPose } from "./pet";

export const PET_COLORS: Record<string, string> = {
  a: "#f72585",
  b: "#d81b72",
  c: "#ff5fa8",
  l: "#00bbf9",
  y: "#fee440",
  w: "#ffffff",
  k: "#1a1a1a",
  o: "#6b4423",
  r: "#b9824d",
  s: "#e3b07a",
  p: "#ffd1e4",
};

const BODY = [
  "....aaaaaa....",
  "..aabbaaccaa..",
  ".laabbaaccaay.",
  ".lawwaaaawway.",
  "laawkaaaawkaay",
  "laaaaakkaaaaay",
  "laabbaaaabbaay",
  "laabbaaaabbaay",
  ".laaaaccaaaay.",
  "..aaaaaaaaaa..",
];

const FEET: Record<PetPose, string> = {
  walk: "..aa..aa..aa..",
  walk2: "...aa..aa..aa.",
  sit: "..aaaaaaaaaa..",
  sleep: "..aaaaaaaaaa..",
  surprised: "..aa......aa..",
};

export function petRows(pose: PetPose): string[] {
  const rows = [...BODY, FEET[pose]];
  if (pose === "sleep") {
    rows[3] = ".laaaaaaaaaay.";
    rows[4] = "laakkaaaakkaay";
    rows[5] = "laaaaaaaaaaaay";
  }
  if (pose === "surprised") {
    rows[2] = ".lawwaaaawway.";
    rows[4] = "laawkaaaawkaay";
    rows[6] = "laabbakkabbaay";
  }
  return rows;
}

export const BASKET_ROWS = [
  `.${"o".repeat(18)}.`,
  `o${"rrs".repeat(6)}o`,
  `o${"rsr".repeat(6)}o`,
  `.o${"srr".repeat(5)}so.`,
  `..o${"o".repeat(14)}o..`,
];

export const CUSHION_ROW = `..${"p".repeat(16)}..`;
