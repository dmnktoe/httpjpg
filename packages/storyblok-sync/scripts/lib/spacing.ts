import { isMarginSide } from "@httpjpg/storyblok-utils";

import type { StoryblokField } from "../../src/index";
import { field } from "./fields";

const SPACING_AXES = {
  mt: "Margin Top",
  mb: "Margin Bottom",
  ml: "Margin Left",
  mr: "Margin Right",
  pt: "Padding Top",
  pb: "Padding Bottom",
  pl: "Padding Left",
  pr: "Padding Right",
} as const;

const BREAKPOINTS = [
  { suffix: "", label: "" },
  { suffix: "Md", label: " (Tablet)" },
  { suffix: "Lg", label: " (Desktop)" },
] as const;

function spacingSchema() {
  const fields: Record<string, StoryblokField> = {};
  const keys: string[] = [];
  let pos = 100;
  for (const { suffix, label: breakpoint } of BREAKPOINTS) {
    for (const [axis, label] of Object.entries(SPACING_AXES)) {
      const key = `${axis}${suffix}`;
      const datasource = isMarginSide(axis) ? "margin-options" : "spacing-options";
      fields[key] = field.datasource(`${label}${breakpoint}`, datasource, { pos: pos++ });
      keys.push(key);
    }
  }
  return { tab_spacing: field.tab("Spacing", keys), ...fields };
}

/** The 24-field Spacing tab; wrap the fields of every blok that reads `spacingStyle(blok)`. */
export function withSpacing(
  schema: Record<string, StoryblokField>,
): Record<string, StoryblokField> {
  return { ...schema, ...spacingSchema() };
}
