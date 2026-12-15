// @vitest-environment node
import { buildMinimizeAll, PANE_BODY, PANE_WIDTH } from "./minimize-all-model";

describe("buildMinimizeAll", () => {
  const model = buildMinimizeAll();

  function onScreen(matrix: string, [u, v]: readonly [number, number]): [number, number] {
    const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = (matrix.match(/-?[\d.]+/g) ?? []).map(
      Number,
    );
    return [a * u + c * v + e, b * u + d * v + f];
  }

  it("stands three windows one behind the other, each with its own thickness", () => {
    expect(model.panes.map((pane) => pane.kind)).toEqual(["graph", "photo", "paper"]);
    for (const pane of model.panes) {
      expect(pane.matrix).toMatch(/^matrix\((-?[\d.]+ ){5}-?[\d.]+\)$/);
      expect(pane.edge).not.toEqual(pane.matrix);
      expect(pane.shape.startsWith("M0 ")).toBe(true);
      expect(pane.shape.endsWith("Z")).toBe(true);
    }
    const tops = model.panes.map((pane) => onScreen(pane.matrix, [0, 0])[1]);
    expect(tops[0]).toBeLessThan(tops[1] as number);
    expect(tops[1]).toBeLessThan(tops[2] as number);
  });

  it("pours every window into the same slot on the shelf", () => {
    for (const pane of model.panes) {
      const [x, y] = onScreen(pane.matrix, pane.neck);
      expect(x).toBeCloseTo(model.slot[0], 0);
      expect(y).toBeCloseTo(model.slot[1], 0);
      expect(pane.neck[1]).toBeGreaterThan(PANE_BODY);
      expect(pane.streaks).toHaveLength(3);
      for (const streak of pane.streaks) {
        expect(streak.endsWith(` ${pane.neck[1]}`)).toBe(true);
      }
    }
  });

  it("keeps the windows and the shelf inside the icon's box", () => {
    const corners = model.panes.flatMap((pane) => [
      onScreen(pane.matrix, [0, 0]),
      onScreen(pane.edge, [PANE_WIDTH, 0]),
      onScreen(pane.matrix, pane.neck),
    ]);
    const shelf =
      [model.shelfTop, ...model.shelfSides]
        .map((face) => face.d)
        .join(" ")
        .match(/-?\d+(\.\d+)?/g)
        ?.map(Number) ?? [];
    const numbers = [...corners.flat(), ...shelf];

    expect(model.shelfSides.length).toBeGreaterThan(0);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(128);
  });
});
