import { describe, expect, it } from "vitest";

import { deserializeGrid, type ExportedGrid, findGridsInBody, serializeGrid } from "./grid-export";
import { type BuilderItem, emptySpacing, GRID_COLS } from "./lib";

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

describe("serializeGrid / deserializeGrid", () => {
  it("round-trips spans, md/lg overrides, spacing, hidden and align", () => {
    const settings = { columns: 12, columnsMd: 8, columnsLg: 12, gap: "4" };
    const source = item({
      x: 2,
      y: 3,
      w: 6,
      h: 2,
      xMd: 1,
      yMd: 4,
      wMd: 4,
      hMd: 3,
      xLg: 0,
      yLg: 1,
      wLg: 12,
      hLg: 1,
      hiddenMd: true,
      alignSelf: "center",
      justifySelf: "end",
      spacing: { base: { mt: "4", pr: "2" }, md: { mb: "8" }, lg: {} },
    });

    const exported = serializeGrid(settings, [source]);
    const back = deserializeGrid(exported);

    expect(back.settings).toEqual(settings);
    expect(back.items).toHaveLength(1);
    expect(back.items[0]).toMatchObject({
      type: "headline",
      x: 2,
      y: 3,
      w: 6,
      h: 2,
      xMd: 1,
      yMd: 4,
      wMd: 4,
      hMd: 3,
      xLg: 0,
      yLg: 1,
      wLg: 12,
      hLg: 1,
      hiddenMd: true,
      alignSelf: "center",
      justifySelf: "end",
      spacing: { base: { mt: "4", pr: "2" }, md: { mb: "8" }, lg: {} },
      data: { text: "Hello", level: "2", align: "" },
    });
  });

  it("maps a full span back to GRID_COLS", () => {
    const { items } = deserializeGrid({
      component: "grid",
      _uid: "grid-1",
      columns: "12",
      items: [
        {
          component: "grid_item",
          _uid: "gi-1",
          colStart: 1,
          rowStart: 1,
          colSpan: "full",
          rowSpan: "2",
          content: [{ component: "headline", _uid: "h-1", text: "Wide" }],
        },
      ],
    });

    expect(items[0].w).toBe(GRID_COLS);
    expect(items[0].h).toBe(2);
  });

  it("auto-flows items that have no colStart or rowStart", () => {
    const { items } = deserializeGrid({
      component: "grid",
      _uid: "grid-1",
      columns: "12",
      items: [
        {
          component: "grid_item",
          _uid: "a",
          colSpan: "8",
          rowSpan: "1",
          content: [{ component: "headline", _uid: "h-1", text: "A" }],
        },
        {
          component: "grid_item",
          _uid: "b",
          colSpan: "8",
          rowSpan: "1",
          content: [{ component: "headline", _uid: "h-2", text: "B" }],
        },
      ],
    });

    expect(items[0]).toMatchObject({ x: 0, y: 0, w: 8 });
    expect(items[1]).toMatchObject({ x: 0, y: 1, w: 8 });
  });
});

describe("findGridsInBody", () => {
  it("keeps only grid bloks from a mixed body", () => {
    const grid = { component: "grid", _uid: "g", columns: "12", items: [] } satisfies ExportedGrid;
    expect(findGridsInBody([{ component: "headline" }, grid, { component: "paragraph" }])).toEqual([
      grid,
    ]);
    expect(findGridsInBody(null)).toEqual([]);
  });
});

describe("serializeGrid edge cases", () => {
  it("omits empty gap and unknown plugins pass data through", () => {
    const exported = serializeGrid({ columns: 12, gap: "" }, [
      item({ type: "unknown_blok", data: { custom: true } }),
    ]);
    expect(exported.gap).toBeUndefined();
    expect(exported.items[0].content[0]).toMatchObject({
      component: "unknown_blok",
      custom: true,
    });
  });

  it("copies md/lg columns from base when they are omitted", () => {
    const exported = serializeGrid({ columns: 8, gap: "4" }, [item()]);
    expect(exported.columns).toBe("8");
    expect(exported.columnsMd).toBe("8");
    expect(exported.columnsLg).toBe("8");
  });
});

describe("deserializeGrid edge cases", () => {
  it("parses full / empty / invalid spans and optional md/lg overrides", () => {
    const { items, settings } = deserializeGrid({
      component: "grid",
      _uid: "g",
      columns: "not-a-number",
      columnsMd: "full",
      columnsLg: "",
      gap: undefined,
      items: [
        {
          component: "grid_item",
          _uid: "gi",
          colSpan: "",
          rowSpan: "full",
          colSpanMd: "full",
          colSpanLg: "0",
          rowSpanMd: "abc",
          rowSpanLg: "3",
          colStart: 0,
          rowStart: "",
          hiddenBase: true,
          content: [],
        },
      ],
    } as unknown as ExportedGrid);

    expect(settings.columns).toBe(GRID_COLS);
    expect(settings.columnsMd).toBe(GRID_COLS);
    expect(settings.gap).toBe("");
    expect(items[0].h).toBe(GRID_COLS);
    expect(items[0].wMd).toBe(GRID_COLS);
    expect(items[0].wLg).toBeUndefined();
    expect(items[0].hLg).toBe(3);
    expect(items[0].hiddenBase).toBe(true);
    expect(items[0].type).toBe("missing");
  });

  it("auto-flows items that wrap onto the next row", () => {
    const { items } = deserializeGrid({
      component: "grid",
      _uid: "g",
      columns: "12",
      items: [
        {
          component: "grid_item",
          _uid: "a",
          colSpan: "8",
          rowSpan: "2",
          content: [{ component: "headline", _uid: "h1", text: "A" }],
        },
        {
          component: "grid_item",
          _uid: "b",
          colSpan: "8",
          rowSpan: "1",
          alignSelf: "center",
          justifySelf: "end",
          content: [{ component: "headline", _uid: "h2", text: "B" }],
        },
      ],
    });
    expect(items[0].x).toBe(0);
    expect(items[0].y).toBe(0);
    expect(items[1].x).toBe(0);
    expect(items[1].y).toBe(2);
    expect(items[1].alignSelf).toBe("center");
  });

  it("falls back when crypto.randomUUID is missing", () => {
    const original = globalThis.crypto;
    Object.defineProperty(globalThis, "crypto", { configurable: true, value: {} });
    try {
      const exported = serializeGrid({ columns: 12, gap: "4" }, [item()]);
      expect(exported._uid).toBeTruthy();
    } finally {
      Object.defineProperty(globalThis, "crypto", { configurable: true, value: original });
    }
  });
});
