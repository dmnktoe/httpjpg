import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { Callout } from "../components/callout/callout";
import { IconButton } from "../components/icon-button/icon-button";
import { ImageComparisonSlider } from "../components/image-comparison-slider/image-comparison-slider";

/** Written by `panda cssgen` next to `styled-system/`; escapes dropped so class names match as they are. */
const STYLES = readFileSync(resolve(__dirname, "../../styles.css"), "utf8").replaceAll("\\", "");

function classesWithoutRule(element: ReactElement): string[] {
  const { container } = render(element);
  const classes = [...container.querySelectorAll("*")].flatMap((node) => [...node.classList]);
  return [...new Set(classes)].filter((name) => !STYLES.includes(`.${name}`));
}

describe("generated CSS", () => {
  it.each(["neutral", "info", "success", "warning", "danger", "brutalist"] as const)(
    "has a rule for every class of the %s Callout",
    (tone) => {
      expect(
        classesWithoutRule(
          <Callout tone={tone} title="Title">
            Text
          </Callout>,
        ),
      ).toEqual([]);
    },
  );

  it.each(["default", "slideshow", "ghost"] as const)(
    "has a rule for every class of the %s IconButton",
    (variant) => {
      for (const size of ["sm", "md", "lg"] as const) {
        expect(
          classesWithoutRule(
            <IconButton icon="play" aria-label="Play" variant={variant} size={size} />,
          ),
        ).toEqual([]);
      }
    },
  );

  it.each(["horizontal", "vertical"] as const)(
    "has a rule for every class of the %s ImageComparisonSlider",
    (orientation) => {
      expect(
        classesWithoutRule(
          <ImageComparisonSlider
            beforeSrc="/a.jpg"
            afterSrc="/b.jpg"
            beforeAlt="Before"
            afterAlt="After"
            orientation={orientation}
          />,
        ),
      ).toEqual([]);
    },
  );
});
