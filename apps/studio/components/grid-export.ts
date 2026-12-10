import { blokPlugin } from "./bloks";
import {
  type BuilderItem,
  createItemId,
  emptySpacing,
  GRID_COLS,
  type GridSettings,
  type ItemSpacing,
  SPACING_SIDES,
} from "./lib";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const BREAKPOINT_SUFFIX: Record<keyof ItemSpacing, string> = {
  base: "",
  md: "Md",
  lg: "Lg",
};

function withSpacing(blok: Record<string, unknown>, item: BuilderItem): Record<string, unknown> {
  const out: Record<string, unknown> = { ...blok };
  for (const breakpoint of ["base", "md", "lg"] as const) {
    const set = item.spacing[breakpoint];
    const suffix = BREAKPOINT_SUFFIX[breakpoint];
    for (const side of SPACING_SIDES) {
      const v = set[side];
      if (v) out[`${side}${suffix}`] = v;
    }
  }
  return out;
}

function readSpacing(blok: Record<string, unknown>): ItemSpacing {
  const spacing = emptySpacing();
  for (const breakpoint of ["base", "md", "lg"] as const) {
    const suffix = BREAKPOINT_SUFFIX[breakpoint];
    for (const side of SPACING_SIDES) {
      const raw = blok[`${side}${suffix}`];
      if (raw != null && raw !== "") {
        spacing[breakpoint][side] = String(raw);
      }
    }
  }
  return spacing;
}

export interface ExportedGrid {
  component: "grid";
  _uid: string;
  columns: string;
  columnsMd?: string;
  columnsLg?: string;
  gap?: string;
  items: ExportedGridItem[];
}

interface ExportedGridItem {
  component: "grid_item";
  _uid: string;
  colStart?: number;
  colStartMd?: number;
  colStartLg?: number;
  rowStart?: number;
  rowStartMd?: number;
  rowStartLg?: number;
  colSpan: string;
  colSpanMd?: string;
  colSpanLg?: string;
  rowSpan: string;
  rowSpanMd?: string;
  rowSpanLg?: string;
  alignSelf?: string;
  justifySelf?: string;
  hiddenBase?: boolean;
  hiddenMd?: boolean;
  hiddenLg?: boolean;
  content: ExportedBlok[];
}

interface ExportedBlok {
  component: string;
  _uid: string;
  [key: string]: unknown;
}

export function serializeGrid(settings: GridSettings, items: BuilderItem[]): ExportedGrid {
  const cols = String(settings.columns);
  return {
    component: "grid",
    _uid: uuid(),
    columns: cols,
    columnsMd: settings.columnsMd ? String(settings.columnsMd) : cols,
    columnsLg: settings.columnsLg ? String(settings.columnsLg) : cols,
    gap: settings.gap || undefined,
    items: items
      .slice()
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map<ExportedGridItem>((it) => {
        const plugin = blokPlugin(it.type);
        const serialized = plugin ? plugin.serialize(it.data) : { ...it.data };
        const child = withSpacing(
          { component: it.type, _uid: uuid(), ...serialized },
          it,
        ) as ExportedBlok;
        return {
          component: "grid_item",
          _uid: uuid(),
          colStart: it.x + 1,
          colStartMd: it.xMd != null ? it.xMd + 1 : undefined,
          colStartLg: it.xLg != null ? it.xLg + 1 : undefined,
          rowStart: it.y + 1,
          rowStartMd: it.yMd != null ? it.yMd + 1 : undefined,
          rowStartLg: it.yLg != null ? it.yLg + 1 : undefined,
          colSpan: String(it.w),
          colSpanMd: it.wMd ? String(it.wMd) : undefined,
          colSpanLg: it.wLg ? String(it.wLg) : undefined,
          rowSpan: String(it.h),
          rowSpanMd: it.hMd ? String(it.hMd) : undefined,
          rowSpanLg: it.hLg ? String(it.hLg) : undefined,
          alignSelf: it.alignSelf || undefined,
          justifySelf: it.justifySelf || undefined,
          hiddenBase: it.hiddenBase || undefined,
          hiddenMd: it.hiddenMd || undefined,
          hiddenLg: it.hiddenLg || undefined,
          content: [child],
        };
      }),
  };
}

function parseSpan(value: unknown, fallback: number): number {
  if (value == null || value === "") return fallback;
  if (value === "full") return GRID_COLS;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function optionalSpan(value: unknown): number | undefined {
  if (value == null || value === "") return undefined;
  if (value === "full") return GRID_COLS;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function str(v: unknown): string | undefined {
  if (v == null || v === "") return undefined;
  return String(v);
}

function asInt(value: unknown): number | undefined {
  if (value == null || value === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function deserializeGrid(grid: ExportedGrid): {
  settings: GridSettings;
  items: BuilderItem[];
} {
  const settings: GridSettings = {
    columns: parseSpan(grid.columns, GRID_COLS),
    columnsMd: grid.columnsMd ? parseSpan(grid.columnsMd, GRID_COLS) : undefined,
    columnsLg: grid.columnsLg ? parseSpan(grid.columnsLg, GRID_COLS) : undefined,
    gap: grid.gap ?? "",
  };

  const flowCols = settings.columnsLg ?? settings.columnsMd ?? settings.columns;

  let cursorX = 0;
  let cursorY = 0;
  let rowMaxH = 1;

  const items: BuilderItem[] = (grid.items ?? []).map((gi) => {
    const inner = gi.content?.[0] ?? { component: "missing", _uid: "" };
    const plugin = blokPlugin(inner.component);
    const data = plugin ? plugin.deserialize(inner) : { ...inner };

    const w = parseSpan(gi.colSpan, plugin?.defaultSize.w ?? 1);
    const h = parseSpan(gi.rowSpan, 1);

    const explicitX = asInt(gi.colStart);
    const explicitY = asInt(gi.rowStart);

    let x: number;
    let y: number;
    if (explicitX != null || explicitY != null) {
      x = Math.max(0, (explicitX ?? 1) - 1);
      y = Math.max(0, (explicitY ?? 1) - 1);
    } else {
      const fitW = Math.min(w, flowCols);
      if (cursorX + fitW > flowCols) {
        cursorX = 0;
        cursorY += rowMaxH;
        rowMaxH = 1;
      }
      x = cursorX;
      y = cursorY;
      cursorX += fitW;
      rowMaxH = Math.max(rowMaxH, h);
    }

    const xMdRaw = asInt(gi.colStartMd);
    const xLgRaw = asInt(gi.colStartLg);
    const yMdRaw = asInt(gi.rowStartMd);
    const yLgRaw = asInt(gi.rowStartLg);

    return {
      id: createItemId(),
      type: inner.component,
      x,
      y,
      w,
      h,
      xMd: xMdRaw != null ? xMdRaw - 1 : undefined,
      xLg: xLgRaw != null ? xLgRaw - 1 : undefined,
      yMd: yMdRaw != null ? yMdRaw - 1 : undefined,
      yLg: yLgRaw != null ? yLgRaw - 1 : undefined,
      wMd: optionalSpan(gi.colSpanMd),
      wLg: optionalSpan(gi.colSpanLg),
      hMd: optionalSpan(gi.rowSpanMd),
      hLg: optionalSpan(gi.rowSpanLg),
      hiddenBase: gi.hiddenBase || undefined,
      hiddenMd: gi.hiddenMd || undefined,
      hiddenLg: gi.hiddenLg || undefined,
      spacing: readSpacing(inner as Record<string, unknown>),
      alignSelf: str(gi.alignSelf),
      justifySelf: str(gi.justifySelf),
      data,
    };
  });

  return { settings, items };
}

export function findGridsInBody(body: unknown): ExportedGrid[] {
  if (!Array.isArray(body)) return [];
  return (body as Array<{ component?: string }>).filter(
    (entry): entry is ExportedGrid => entry?.component === "grid",
  );
}
