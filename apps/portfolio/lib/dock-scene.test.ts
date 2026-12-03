// @vitest-environment node
import { createScene, degrees, rotateY } from "./dock-scene";

describe("createScene", () => {
  const scene = createScene({ yaw: degrees(-30), pitch: degrees(20), scale: 2, cx: 64, cy: 80 });

  it("puts the origin at the camera's centre and scales the rest", () => {
    expect(scene.screen([0, 0, 0])).toEqual([64, 80]);
    expect(scene.screen([0, 10, 0])[1]).toBeCloseTo(80 - 20 * Math.cos(degrees(20)));
  });

  it("draws a face only while it is turned toward the viewer", () => {
    const toward = scene.face(
      [
        [0, 0, 0],
        [10, 0, 0],
        [10, 10, 0],
        [0, 10, 0],
      ],
      [200, 200, 200],
      [1, 0.9],
    );
    const away = scene.face(
      [
        [0, 0, 0],
        [0, 10, 0],
        [10, 10, 0],
        [10, 0, 0],
      ],
      [200, 200, 200],
      [1, 0.9],
    );

    expect(toward?.d).toMatch(/^M.+Z$/);
    expect(toward?.near).toMatch(/^rgb\(\d+ \d+ \d+\)$/);
    expect(away).toBeNull();
  });

  it("lights a face that looks up brighter than one that looks down the side", () => {
    const level = (color: string) => Number(/rgb\((\d+)/.exec(color)?.[1]);

    expect(level(scene.shade([200, 200, 200], [0, 1, 0]))).toBeGreaterThan(
      level(scene.shade([200, 200, 200], [1, 0, 0])),
    );
  });

  it("keeps only the side of a box the camera sees", () => {
    const square = [
      [-5, -5, 0],
      [5, -5, 0],
      [5, 5, 0],
      [-5, 5, 0],
    ] as const;
    const faces = scene.band(
      square.map(([x, y]) => [x, y, 0] as const),
      square.map(([x, y]) => [x, y, -10] as const),
      [200, 200, 200],
      [0, 0, -5],
      [1, 0.9],
    );

    expect(faces.length).toBeGreaterThan(0);
    expect(faces.length).toBeLessThan(4);
  });

  it("maps a plane's unit square onto the screen", () => {
    const matrix = scene.plane([0, 0, 0], [1, 0, 0], [0, -1, 0]);
    const [a, b, , , e, f] = /matrix\((.+)\)/.exec(matrix)![1].split(" ").map(Number);
    const [x] = rotateY([1, 0, 0], degrees(-30));

    expect([e, f]).toEqual([64, 80]);
    expect(a).toBeCloseTo(x * 2, 1);
    expect(b).not.toBe(0);
  });
});
