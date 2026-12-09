export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "auto";

// A plain `1fr` lets a wide child stretch its track past the grid.
export function gridTemplate(columns: GridColumns): string {
  return columns === "auto"
    ? "repeat(auto-fit, minmax(200px, 1fr))"
    : `repeat(${columns}, minmax(0, 1fr))`;
}

export interface GridTrack {
  start?: number;
  end?: number;
  span?: number | "full";
}

export function carryTrack(below: GridTrack, own: GridTrack): GridTrack {
  if (own.start === undefined && own.end === undefined && own.span === undefined) {
    return below;
  }
  if (own.span === "full") {
    return { start: own.start, end: own.end, span: "full" };
  }
  const start = own.start ?? below.start;
  if (own.end !== undefined || own.span !== undefined) {
    return { start, end: own.end, span: own.span };
  }
  if (below.end === undefined) {
    return { start, span: below.span };
  }
  if (below.start !== undefined && below.start > 0 && below.end > below.start) {
    return { start, span: below.end - below.start };
  }
  return { start, end: below.end };
}

export function trackLine({ start, end, span }: GridTrack): string {
  if (end !== undefined) {
    const from = start ?? (span === "full" ? 1 : span ? `span ${span}` : "auto");
    return `${from} / ${end}`;
  }
  if (span === "full") {
    return `${start ?? 1} / -1`;
  }
  if (start !== undefined) {
    return span ? `${start} / span ${span}` : `${start}`;
  }
  return span ? `span ${span}` : "auto";
}
