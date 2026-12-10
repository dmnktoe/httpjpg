import { CMS_OPTIONS, spacingLabel } from "@httpjpg/storyblok-utils";

export { BLOK_REGISTRY, type BlokPlugin, blokPlugin } from "./bloks";
export type { FieldDef } from "./bloks";

export const GRID_COLS = 12;
export const ROW_HEIGHT_PX = 40;
export const MIN_ROWS = 30;

export type Viewport = "base" | "md" | "lg";

export const VIEWPORT_WIDTH_PX: Record<Viewport, number | null> = {
  base: 390,
  md: 768,
  lg: null,
};

export const SPACING_SIDES = ["mt", "mb", "ml", "mr", "pt", "pb", "pl", "pr"] as const;
export type SpacingSide = (typeof SPACING_SIDES)[number];

export type SpacingSet = Partial<Record<SpacingSide, string>>;

export interface ItemSpacing {
  base: SpacingSet;
  md: SpacingSet;
  lg: SpacingSet;
}

export interface BuilderItem {
  id: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
  xMd?: number;
  yMd?: number;
  xLg?: number;
  yLg?: number;
  wMd?: number;
  wLg?: number;
  hMd?: number;
  hLg?: number;
  hiddenBase?: boolean;
  hiddenMd?: boolean;
  hiddenLg?: boolean;
  spacing: ItemSpacing;
  alignSelf?: string;
  justifySelf?: string;
  data: Record<string, unknown>;
}

export function emptySpacing(): ItemSpacing {
  return { base: {}, md: {}, lg: {} };
}

export function effectiveSpacing(item: BuilderItem, viewport: Viewport): SpacingSet {
  const { base, md, lg } = item.spacing;
  if (viewport === "lg") return { ...base, ...md, ...lg };
  if (viewport === "md") return { ...base, ...md };
  return { ...base };
}

export interface GridSettings {
  columns: number;
  columnsMd?: number;
  columnsLg?: number;
  gap: string;
}

export function effectiveColumns(settings: GridSettings, viewport: Viewport): number {
  if (viewport === "lg") return settings.columnsLg ?? settings.columnsMd ?? settings.columns;
  if (viewport === "md") return settings.columnsMd ?? settings.columns;
  return settings.columns;
}

export function effectiveW(item: BuilderItem, viewport: Viewport): number {
  if (viewport === "lg") return item.wLg ?? item.wMd ?? item.w;
  if (viewport === "md") return item.wMd ?? item.w;
  return item.w;
}

export function effectiveH(item: BuilderItem, viewport: Viewport): number {
  if (viewport === "lg") return item.hLg ?? item.hMd ?? item.h;
  if (viewport === "md") return item.hMd ?? item.h;
  return item.h;
}

export function patchSize(viewport: Viewport, w: number, h: number): Partial<BuilderItem> {
  if (viewport === "lg") return { wLg: w, hLg: h };
  if (viewport === "md") return { wMd: w, hMd: h };
  return { w, h };
}

export function effectiveX(item: BuilderItem, viewport: Viewport): number {
  if (viewport === "lg") return item.xLg ?? item.xMd ?? item.x;
  if (viewport === "md") return item.xMd ?? item.x;
  return item.x;
}

export function effectiveY(item: BuilderItem, viewport: Viewport): number {
  if (viewport === "lg") return item.yLg ?? item.yMd ?? item.y;
  if (viewport === "md") return item.yMd ?? item.y;
  return item.y;
}

export function patchPosition(viewport: Viewport, x: number, y: number): Partial<BuilderItem> {
  if (viewport === "lg") return { xLg: x, yLg: y };
  if (viewport === "md") return { xMd: x, yMd: y };
  return { x, y };
}

export function nudgeItem(
  item: BuilderItem,
  viewport: Viewport,
  cols: number,
  dx: number,
  dy: number,
): BuilderItem {
  const w = effectiveW(item, viewport);
  const x = clamp(effectiveX(item, viewport) + dx, 0, Math.max(0, cols - w));
  const y = Math.max(0, effectiveY(item, viewport) + dy);
  return { ...item, ...patchPosition(viewport, x, y) };
}

export function duplicateItem(item: BuilderItem, viewport: Viewport, cols: number): BuilderItem {
  return {
    ...nudgeItem(item, viewport, cols, 1, 1),
    id: createItemId(),
    data: { ...item.data },
  };
}

export function effectiveHidden(item: BuilderItem, viewport: Viewport): boolean {
  if (viewport === "lg") return Boolean(item.hiddenLg);
  if (viewport === "md") return Boolean(item.hiddenMd);
  return Boolean(item.hiddenBase);
}

export function hiddenFieldForViewport(viewport: Viewport): "hiddenBase" | "hiddenMd" | "hiddenLg" {
  if (viewport === "lg") return "hiddenLg";
  if (viewport === "md") return "hiddenMd";
  return "hiddenBase";
}

export type LayoutAxis = "w" | "h" | "x" | "y";

export function layoutFieldForViewport<A extends LayoutAxis>(
  axis: A,
  viewport: Viewport,
): A | `${A}Md` | `${A}Lg` {
  if (viewport === "lg") return `${axis}Lg`;
  if (viewport === "md") return `${axis}Md`;
  return axis;
}

function labelize<T extends string>(values: readonly T[]): { value: T; label: string }[] {
  return values.map((v) => ({
    value: v,
    label: v.charAt(0).toUpperCase() + v.slice(1),
  }));
}

const EMPTY_OPTION = { value: "", label: "—" } as const;

export const ALIGN_SELF_OPTIONS = [EMPTY_OPTION, ...labelize(CMS_OPTIONS.alignItems)];

export const JUSTIFY_SELF_OPTIONS = [EMPTY_OPTION, ...labelize(CMS_OPTIONS.justifyItems)];

function spacingOption(key: string) {
  return { value: key, label: spacingLabel(key) };
}

export const SPACING_OPTIONS = [EMPTY_OPTION, ...CMS_OPTIONS.spacing.map(spacingOption)];

export const MARGIN_OPTIONS = [EMPTY_OPTION, ...CMS_OPTIONS.margin.map(spacingOption)];

export const GRID_SPAN_OPTIONS = [
  EMPTY_OPTION,
  ...CMS_OPTIONS.gridSpan.map((v) => ({
    value: v,
    label: v === "full" ? "Full" : v,
  })),
];

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createItemId(): string {
  return `item-${Math.random().toString(36).slice(2, 10)}`;
}
