import { dockMagnification } from "./lib";

describe("dockMagnification", () => {
  it("grows the item under the pointer most", () => {
    expect(dockMagnification(0)).toBeCloseTo(1.7);
  });

  it("falls off with distance on either side, the same both ways", () => {
    const near = dockMagnification(0.5);
    const far = dockMagnification(1.5);

    expect(near).toBeLessThan(1.7);
    expect(far).toBeLessThan(near);
    expect(far).toBeGreaterThan(1);
    expect(dockMagnification(-1.5)).toBe(far);
  });

  it("leaves items beyond its reach and a pointer off the dock alone", () => {
    expect(dockMagnification(2.25)).toBe(1);
    expect(dockMagnification(10)).toBe(1);
    expect(dockMagnification(Number.POSITIVE_INFINITY)).toBe(1);
    expect(dockMagnification(Number.NaN)).toBe(1);
  });
});
