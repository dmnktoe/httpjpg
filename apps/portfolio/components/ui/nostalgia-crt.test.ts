// @vitest-environment node
import { buildCrt } from "./nostalgia-crt";

describe("buildCrt", () => {
  const crt = buildCrt();

  it("draws only the faces of the case turned toward the viewer", () => {
    expect(crt.bezel.length).toBeGreaterThan(0);
    expect(crt.bezel.length).toBeLessThan(36);
    expect(crt.housing.length).toBeGreaterThan(0);
    expect(crt.floppy.length).toBeGreaterThan(0);
  });

  it("lights every face from front to back", () => {
    for (const face of [...crt.bezel, ...crt.housing, ...crt.foot, ...crt.floppy]) {
      expect(face.d).toMatch(/^M.+Z$/);
      expect(face.near).toMatch(/^rgb\(\d+ \d+ \d+\)$/);
      expect(face.from).not.toEqual(face.to);
    }
  });

  it("maps the screen and the floppy's label onto their faces", () => {
    expect(crt.front).toMatch(/^matrix\((-?[\d.]+ ){5}-?[\d.]+\)$/);
    expect(crt.floppyFront).toMatch(/^matrix\(/);
    expect(crt.front).not.toEqual(crt.floppyFront);
  });

  it("keeps the whole set inside the icon's box", () => {
    const paths = [...crt.foot, ...crt.housing, ...crt.bezel, ...crt.floppy].map((face) => face.d);
    const numbers =
      paths
        .join(" ")
        .match(/-?\d+(\.\d+)?/g)
        ?.map(Number) ?? [];

    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(128);
  });
});
