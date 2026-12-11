import { describe, expect, it } from "vitest";

import {
  type BuilderItem,
  clamp,
  createItemId,
  duplicateItem,
  effectiveColumns,
  effectiveH,
  effectiveHidden,
  effectiveSpacing,
  effectiveW,
  effectiveX,
  effectiveY,
  emptySpacing,
  hiddenFieldForViewport,
  layoutFieldForViewport,
  MARGIN_OPTIONS,
  nudgeItem,
  patchPosition,
  patchSize,
  SPACING_OPTIONS,
} from "./lib";

function item(overrides: Partial<BuilderItem> = {}): BuilderItem {
  return {
    id: "item-a",
    type: "headline",
    x: 0,
    y: 0,
    w: 4,
    h: 2,
    spacing: emptySpacing(),
    data: { text: "Hello", level: "2", align: "" },
    ...overrides,
  };
}

describe("nudgeItem / duplicateItem", () => {
  it("writes the active viewport instead of always mutating base x/y", () => {
    const source = item({ x: 0, y: 0, xMd: 2, yMd: 3, w: 4 });

    expect(nudgeItem(source, "md", 12, 1, 0)).toMatchObject({ x: 0, y: 0, xMd: 3, yMd: 3 });
    expect(nudgeItem(source, "base", 12, 1, 1)).toMatchObject({ x: 1, y: 1, xMd: 2, yMd: 3 });
  });

  it("clamps against the current viewport width", () => {
    const source = item({ x: 10, w: 4 });
    expect(nudgeItem(source, "base", 12, 4, 0)).toMatchObject({ x: 8, w: 4 });
  });

  it("duplicates onto the active viewport and clones data", () => {
    const source = item({ x: 1, y: 1, xLg: 2, yLg: 4, data: { text: "Hello", level: "2" } });
    const dup = duplicateItem(source, "lg", 12);

    expect(dup.id).not.toBe(source.id);
    expect(dup.data).toEqual(source.data);
    expect(dup.data).not.toBe(source.data);
    expect(dup).toMatchObject({ x: 1, y: 1, xLg: 3, yLg: 5 });
  });
});

describe("spacing / effective geometry", () => {
  it("exposes signed pull-out values on MARGIN_OPTIONS only", () => {
    expect(MARGIN_OPTIONS).toContainEqual({ value: "\u22124", label: "\u22124 (\u22121rem)" });
    expect(SPACING_OPTIONS.some((option) => option.value.startsWith("\u2212"))).toBe(false);
  });

  it("cascades spacing, columns, and box geometry across viewports", () => {
    const source = item({
      w: 4,
      h: 2,
      wMd: 6,
      hMd: 3,
      wLg: 12,
      hLg: 1,
      x: 0,
      y: 1,
      xMd: 2,
      yMd: 3,
      xLg: 4,
      yLg: 5,
      hiddenBase: true,
      hiddenMd: false,
      hiddenLg: true,
      spacing: { base: { mt: "2" }, md: { mb: "4" }, lg: { pt: "8" } },
    });

    expect(effectiveSpacing(source, "base")).toEqual({ mt: "2" });
    expect(effectiveSpacing(source, "md")).toEqual({ mt: "2", mb: "4" });
    expect(effectiveSpacing(source, "lg")).toEqual({ mt: "2", mb: "4", pt: "8" });

    expect(effectiveW(source, "base")).toBe(4);
    expect(effectiveW(source, "md")).toBe(6);
    expect(effectiveW(source, "lg")).toBe(12);
    expect(effectiveH(source, "base")).toBe(2);
    expect(effectiveH(source, "md")).toBe(3);
    expect(effectiveH(source, "lg")).toBe(1);
    expect(effectiveX(source, "base")).toBe(0);
    expect(effectiveX(source, "md")).toBe(2);
    expect(effectiveX(source, "lg")).toBe(4);
    expect(effectiveY(source, "base")).toBe(1);
    expect(effectiveY(source, "md")).toBe(3);
    expect(effectiveY(source, "lg")).toBe(5);

    expect(effectiveHidden(source, "base")).toBe(true);
    expect(effectiveHidden(source, "md")).toBe(false);
    expect(effectiveHidden(source, "lg")).toBe(true);
    expect(hiddenFieldForViewport("base")).toBe("hiddenBase");
    expect(hiddenFieldForViewport("md")).toBe("hiddenMd");
    expect(hiddenFieldForViewport("lg")).toBe("hiddenLg");
  });

  it("names the layout field each viewport writes", () => {
    expect(layoutFieldForViewport("w", "base")).toBe("w");
    expect(layoutFieldForViewport("h", "md")).toBe("hMd");
    expect(layoutFieldForViewport("x", "lg")).toBe("xLg");
    expect(layoutFieldForViewport("y", "md")).toBe("yMd");
  });

  it("falls columns back through lg → md → base", () => {
    expect(effectiveColumns({ columns: 4, gap: "4" }, "base")).toBe(4);
    expect(effectiveColumns({ columns: 4, columnsMd: 8, gap: "4" }, "md")).toBe(8);
    expect(effectiveColumns({ columns: 4, columnsMd: 8, gap: "4" }, "lg")).toBe(8);
    expect(effectiveColumns({ columns: 4, columnsMd: 8, columnsLg: 12, gap: "4" }, "lg")).toBe(12);
    expect(effectiveColumns({ columns: 4, gap: "4" }, "md")).toBe(4);
  });

  it("patches size and position onto the active viewport", () => {
    expect(patchSize("base", 3, 2)).toEqual({ w: 3, h: 2 });
    expect(patchSize("md", 3, 2)).toEqual({ wMd: 3, hMd: 2 });
    expect(patchSize("lg", 3, 2)).toEqual({ wLg: 3, hLg: 2 });
    expect(patchPosition("base", 1, 4)).toEqual({ x: 1, y: 4 });
    expect(patchPosition("md", 1, 4)).toEqual({ xMd: 1, yMd: 4 });
    expect(patchPosition("lg", 1, 4)).toEqual({ xLg: 1, yLg: 4 });
  });

  it("clamps and mints ids", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
    expect(createItemId()).toMatch(/^item-/);
  });
});
