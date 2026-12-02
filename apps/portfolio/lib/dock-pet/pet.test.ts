import {
  carry,
  createPet,
  drop,
  PET_SLEEP_AFTER,
  type PetState,
  type PetWorld,
  poseOf,
  startle,
  stepPet,
} from "./pet";

const SIZE = { width: 28, height: 22 };

function world(overrides: Partial<PetWorld> = {}): PetWorld {
  return {
    shelf: { left: 100, right: 500, y: 700 },
    floorY: 796,
    width: 1200,
    size: SIZE,
    pointer: null,
    perches: [],
    reduced: false,
    ...overrides,
  };
}

function run(pet: PetState, place: PetWorld, seconds: number, random = () => 0.5): PetState {
  let state = pet;
  for (let t = 0; t < seconds; t += 1 / 60) {
    state = stepPet(state, place, 1 / 60, random);
  }
  return state;
}

describe("stepPet", () => {
  it("falls and lands on the shelf", () => {
    const pet = { ...createPet(200, 600), mode: "fall" as const };

    const landed = run(pet, world(), 1);

    expect(landed.y).toBe(700);
    expect(landed.mode).not.toBe("fall");
    expect(landed.ground).toBe("shelf");
  });

  it("walks to where it decided and stays on the shelf", () => {
    const walked = run(createPet(200, 700), world(), 2.3, () => 0.6);
    expect(walked.mode).toBe("walk");

    const arrived = run(walked, world(), 20, () => 0.6);
    expect(arrived.x).toBeGreaterThanOrEqual(106);
    expect(arrived.x).toBeLessThanOrEqual(500 - 28 - 6);
  });

  it("falls asleep when nothing happens and wakes for a pointer", () => {
    const sleeping = run(createPet(200, 700), world(), PET_SLEEP_AFTER + 1, () => 0.95);
    expect(sleeping.mode).toBe("sleep");
    expect(poseOf(sleeping)).toBe("sleep");

    const chasing = stepPet(sleeping, world({ pointer: { x: 320, y: 650 } }), 1 / 60);
    expect(chasing.mode).toBe("chase");
    expect(chasing.facing).toBe(1);

    const caught = run(chasing, world({ pointer: { x: 320, y: 650 } }), 3);
    expect(Math.abs(caught.x + SIZE.width / 2 - 320)).toBeLessThan(6);
  });

  it("ignores a pointer far above the shelf", () => {
    const pet = stepPet(createPet(200, 700), world({ pointer: { x: 220, y: 100 } }), 1 / 60);
    expect(pet.mode).toBe("idle");
  });

  it("hops onto an icon, sits there and comes down again", () => {
    const perch = { id: "feed", left: 300, right: 340, top: 660 };
    const place = world({ perches: [perch] });
    const heading = run(createPet(150, 700), place, 2.3, () => 0.1);
    expect(heading.perch).toBe("feed");

    const perched = run(heading, place, 8, () => 0.1);
    expect(perched.mode).toBe("perch");
    expect(perched.y).toBe(660);

    const down = run(perched, place, 10, () => 0.9);
    expect(down.ground).toBe("shelf");
    expect(down.y).toBe(700);
  });

  it("falls to the bottom of the window without a shelf", () => {
    const pet = run(createPet(200, 700), world({ shelf: null }), 1);
    expect(pet.ground).toBe("floor");
    expect(pet.y).toBe(796);
  });

  it("neither walks nor jumps for reduced motion", () => {
    const place = world({ reduced: true });
    const still = run(createPet(200, 700), place, 5);
    expect(still.x).toBe(200);
    expect(run(still, place, PET_SLEEP_AFTER).mode).toBe("sleep");
    expect(startle(still, true).mode).toBe("idle");
  });
});

describe("carry and drop", () => {
  it("follows the hand and falls onto the shelf when let go above it", () => {
    const held = carry(createPet(200, 700), 300, 600);
    expect(stepPet(held, world(), 1).x).toBe(300);
    expect(poseOf(held)).toBe("surprised");

    const dropped = drop(held, world());
    expect(dropped.ground).toBe("shelf");
    expect(run(dropped, world(), 1).y).toBe(700);
  });

  it("falls to the bottom of the window when let go beside the dock", () => {
    const dropped = drop(carry(createPet(200, 700), 900, 300), world());
    expect(dropped.ground).toBe("floor");

    const landed = run(dropped, world(), 1.5);
    expect(landed.y).toBe(796);
    expect(landed.x).toBe(900);
  });

  it("lands at once for reduced motion", () => {
    const dropped = drop(carry(createPet(200, 700), 900, 300), world({ reduced: true }));
    expect(dropped.y).toBe(796);
    expect(dropped.mode).toBe("idle");
  });
});

describe("startle", () => {
  it("jumps and looks surprised", () => {
    const poked = startle(createPet(200, 700), false);
    expect(poked.mode).toBe("hop");
    expect(poseOf(poked)).toBe("surprised");
    expect(run(poked, world(), 1).y).toBe(700);
  });
});
