// @vitest-environment node
import { buildTrophyPodium, type TrophyGrade } from "./trophy-podium-model";

const GRADES: TrophyGrade[] = ["platinum", "gold", "silver", "bronze"];

function channels(color: string): number[] {
  return (/rgb\(([\d ]+)\)/.exec(color)?.[1] ?? "").split(" ").map(Number);
}

function average(colors: string[]): number[] {
  const sums = colors.map(channels).reduce((a, b) => a.map((value, index) => value + b[index]));
  return sums.map((value) => value / colors.length);
}

function vector(matrix: string): number[] {
  return matrix.slice(7, -1).split(" ").map(Number).slice(0, 2);
}

describe("buildTrophyPodium", () => {
  it("casts the cup in the grade's metal", () => {
    const [platinum, gold, bronze] = (["platinum", "gold", "bronze"] as const).map((grade) =>
      average(buildTrophyPodium(grade).cup.map((face) => face.near)),
    );

    expect(gold[0]).toBeGreaterThan(gold[2] * 1.5);
    expect(bronze[0]).toBeGreaterThan(bronze[1]);
    expect(bronze[1]).toBeGreaterThan(bronze[2]);
    expect(platinum[2]).toBeGreaterThanOrEqual(platinum[0]);
  });

  it("turns the medal with the plinth's nameplate, on the front of the cup", () => {
    const podium = buildTrophyPodium("gold");
    const [mx, my] = vector(podium.medal.matrix);
    const [px, py] = vector(podium.plaque);

    expect(mx / Math.hypot(mx, my)).toBeCloseTo(px / Math.hypot(px, py), 2);
    expect(podium.medal.well).not.toEqual(podium.medal.bezel);
    expect(podium.medal.size).toBeGreaterThan(0);
  });

  it("lets only platinum sparkle", () => {
    for (const grade of GRADES) {
      expect(buildTrophyPodium(grade).sparkles.length > 0).toBe(grade === "platinum");
    }
  });

  it("lights the front and right edge of each step of the plinth", () => {
    const podium = buildTrophyPodium("gold");

    expect(podium.lips).toHaveLength(2);
    for (const lip of podium.lips) {
      expect(lip).toMatch(/^M[\d. -]+(L[\d. -]+){9,}$/);
    }
    expect(podium.sheen).toMatch(/Z$/);
  });

  it("keeps the trophy inside the icon's box", () => {
    const podium = buildTrophyPodium("platinum");
    const paths = [
      ...podium.plinth.map((face) => face.d),
      ...podium.cup.map((face) => face.d),
      podium.rim,
      podium.handleAhead,
      podium.handleBehind,
      podium.medal.bezel,
      podium.sheen,
      ...podium.lips,
    ];
    const numbers =
      paths
        .join(" ")
        .match(/-?\d+(\.\d+)?/g)
        ?.map(Number) ?? [];

    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(128);
  });
});
