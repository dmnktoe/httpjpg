import type { StoryblokField } from "../../src/index";
import { field, tabbed } from "./fields";
import { inlineOptions } from "./options";

/** Motion tab, read at runtime by `EntranceMotion`. Compose as `withSpacing(withMotion(schema))`. */
export function withMotion(schema: Record<string, StoryblokField>): Record<string, StoryblokField> {
  return {
    ...schema,
    ...tabbed("Motion", "motion", {
      animation: field.options("Entrance Animation", inlineOptions.entranceAnimation, {
        default_value: "none",
        description:
          "Plays once when the blok scrolls into view. Off under reduced motion; none keeps existing pages still.",
        tooltip: true,
      }),
      animationDelay: field.number("Animation Delay (s)", { default_value: "0" }),
    }),
  };
}
