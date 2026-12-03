// @vitest-environment node
import { buildRecordCrate } from "./record-crate-model";

describe("buildRecordCrate", () => {
  const crate = buildRecordCrate();

  it("stands four sleeves in the crate, the cover in front the largest", () => {
    expect(crate.sleeves).toHaveLength(4);
    const front = crate.sleeves.at(-1)!;
    for (const sleeve of crate.sleeves.slice(0, -1)) {
      expect(front.size).toBeGreaterThanOrEqual(sleeve.size);
    }
    for (const sleeve of crate.sleeves) {
      expect(sleeve.edges.length).toBeGreaterThan(0);
      expect(sleeve.matrix).toMatch(/^matrix\((-?[\d.]+ ){5}-?[\d.]+\)$/);
    }
  });

  it("lights the outside of the crate brighter than the inside", () => {
    const level = (color: string) => Number(/rgb\((\d+)/.exec(color)?.[1]);

    expect(level(crate.front.light)).toBeGreaterThan(level(crate.inside[0].light));
    expect(level(crate.front.light)).toBeGreaterThan(level(crate.front.dark));
    expect(crate.front.matrix).not.toEqual(crate.side.matrix);
  });

  it("keeps the crate inside the icon's box", () => {
    const paths = [
      ...crate.rimsBehind,
      ...crate.rimsAhead,
      ...crate.sleeves.flatMap((sleeve) => sleeve.edges),
    ].map((face) => face.d);
    const numbers =
      paths
        .join(" ")
        .match(/-?\d+(\.\d+)?/g)
        ?.map(Number) ?? [];

    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(128);
  });
});
