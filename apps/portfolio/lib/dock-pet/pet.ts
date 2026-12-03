export type PetMode = "idle" | "walk" | "chase" | "sleep" | "hop" | "fall" | "carried" | "perch";

export type PetPose = "walk" | "walk2" | "sit" | "sleep" | "surprised";

export type PetGround = "shelf" | "floor" | "perch";

export interface PetState {
  mode: PetMode;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  elapsed: number;
  calm: number;
  target: number | null;
  ground: PetGround;
  perch: string | null;
  startled: number;
}

export interface PetPerch {
  id: string;
  left: number;
  right: number;
  top: number;
}

export interface PetWorld {
  shelf: { left: number; right: number; y: number } | null;
  floorY: number;
  width: number;
  size: { width: number; height: number };
  pointer: { x: number; y: number } | null;
  perches: PetPerch[];
  reduced: boolean;
}

export const PET_GRAVITY = 1800;
export const PET_WALK_SPEED = 36;
export const PET_RUN_SPEED = 120;
export const PET_SLEEP_AFTER = 14;

const CHASE_REACH_X = 180;
const CHASE_REACH_Y = 220;
const MARGIN = 6;
const IDLE_FOR = 2.2;

export function createPet(x: number, y: number, ground: PetGround = "shelf"): PetState {
  return {
    mode: "idle",
    x,
    y,
    vx: 0,
    vy: 0,
    facing: 1,
    elapsed: 0,
    calm: 0,
    target: null,
    ground,
    perch: null,
    startled: 0,
  };
}

export function stepPet(
  state: PetState,
  world: PetWorld,
  dt: number,
  random: () => number = Math.random,
): PetState {
  const pet = {
    ...state,
    elapsed: state.elapsed + dt,
    calm: state.calm + dt,
    startled: Math.max(0, state.startled - dt),
  };
  if (pet.mode === "carried") {
    return pet;
  }
  const ground = groundOf(pet, world);
  if (!ground) {
    return land(pet, world);
  }
  if (world.reduced) {
    const mode = pet.mode === "sleep" || pet.calm > PET_SLEEP_AFTER ? "sleep" : "idle";
    return {
      ...to(pet, mode),
      x: clamp(pet.x, ground.left, ground.right),
      y: ground.y,
      vx: 0,
      vy: 0,
    };
  }

  if (pet.mode === "hop" || pet.mode === "fall") {
    return fly(pet, world, dt);
  }

  pet.y = ground.y;
  pet.x = clamp(pet.x, ground.left, ground.right);

  const chasing = pointerNear(pet, world, ground.y);
  if (chasing && pet.mode !== "perch") {
    return chase(pet, world, chasing, ground, dt);
  }

  switch (pet.mode) {
    case "walk": {
      const walked = walk(pet, ground, dt, PET_WALK_SPEED);
      const perch = walked.mode === "hop" ? findPerch(world, walked.perch) : null;
      return perch
        ? { ...walked, vy: -Math.sqrt(2 * PET_GRAVITY * (ground.y - perch.top + 8)) }
        : walked;
    }
    case "chase":
      return to(pet, "idle");
    case "sleep":
      return pet;
    case "perch":
      if (pet.elapsed > 4 + random() * 4) {
        return {
          ...to(leavePerch(pet), "hop"),
          vy: -320,
          vx: (random() < 0.5 ? -1 : 1) * 70,
        };
      }
      return pet;
    default:
      return idle(pet, world, ground, random);
  }
}

export function startle(state: PetState, reduced: boolean): PetState {
  const pet = { ...state, calm: 0, startled: 0.7 };
  if (reduced || state.mode === "carried") {
    return { ...pet, mode: state.mode === "sleep" ? "idle" : state.mode, elapsed: 0 };
  }
  return { ...leavePerch(pet), mode: "hop", elapsed: 0, vy: -380, vx: 0 };
}

export function carry(state: PetState, x: number, y: number): PetState {
  return {
    ...state,
    mode: "carried",
    x,
    y,
    vx: 0,
    vy: 0,
    calm: 0,
    startled: 0.7,
    perch: null,
  };
}

export function drop(state: PetState, world: PetWorld): PetState {
  const onShelf =
    world.shelf !== null &&
    state.x + world.size.width / 2 >= world.shelf.left &&
    state.x + world.size.width / 2 <= world.shelf.right &&
    state.y <= world.shelf.y + 2;
  const pet: PetState = {
    ...state,
    mode: "fall",
    elapsed: 0,
    vx: 0,
    vy: 0,
    ground: onShelf ? "shelf" : "floor",
  };
  return world.reduced ? land(pet, world) : pet;
}

export function poseOf(state: PetState): PetPose {
  if (state.startled > 0 || state.mode === "carried") {
    return "surprised";
  }
  if (state.mode === "sleep") {
    return "sleep";
  }
  if (state.mode === "walk" || state.mode === "chase") {
    return Math.floor(state.elapsed * (state.mode === "chase" ? 9 : 5)) % 2 === 0
      ? "walk"
      : "walk2";
  }
  return state.mode === "hop" || state.mode === "fall" ? "walk2" : "sit";
}

function idle(
  pet: PetState,
  world: PetWorld,
  ground: { left: number; right: number; y: number },
  random: () => number,
): PetState {
  if (pet.calm > PET_SLEEP_AFTER) {
    return to(pet, "sleep");
  }
  if (pet.elapsed < IDLE_FOR) {
    return pet;
  }
  const roll = random();
  const perches = pet.ground === "shelf" ? world.perches : [];
  if (roll < 0.25 && perches.length > 0) {
    const perch = perches[Math.floor(random() * perches.length)] as PetPerch;
    return { ...to(pet, "walk"), target: centerOn(perch, world.size.width), perch: perch.id };
  }
  if (roll < 0.8) {
    const target = ground.left + random() * Math.max(0, ground.right - ground.left);
    return { ...to(pet, "walk"), target, perch: null };
  }
  return { ...to(pet, "idle"), elapsed: random() };
}

function walk(
  pet: PetState,
  ground: { left: number; right: number; y: number },
  dt: number,
  speed: number,
): PetState {
  const target = clamp(pet.target ?? pet.x, ground.left, ground.right);
  const gap = target - pet.x;
  if (Math.abs(gap) <= speed * dt) {
    const arrived = { ...pet, x: target, target: null };
    return pet.perch ? { ...to(arrived, "hop"), vy: -430, perch: pet.perch } : to(arrived, "idle");
  }
  const facing: 1 | -1 = gap > 0 ? 1 : -1;
  return { ...pet, facing, x: pet.x + facing * speed * dt };
}

function chase(
  pet: PetState,
  world: PetWorld,
  pointer: { x: number; y: number },
  ground: { left: number; right: number; y: number },
  dt: number,
): PetState {
  const target = clamp(pointer.x - world.size.width / 2, ground.left, ground.right);
  const close = Math.abs(target - pet.x) < 4;
  const chasing = pet.mode === "chase" ? pet : { ...to(pet, "chase"), perch: null };
  if (close) {
    return {
      ...chasing,
      calm: 0,
      facing: pointer.x >= pet.x + world.size.width / 2 ? 1 : -1,
      mode: "idle",
      elapsed: 0,
    };
  }
  return {
    ...walk({ ...chasing, target, perch: null }, ground, dt, PET_RUN_SPEED),
    calm: 0,
    mode: "chase",
  };
}

function fly(pet: PetState, world: PetWorld, dt: number): PetState {
  const vy = pet.vy + PET_GRAVITY * dt;
  const next = { ...pet, vy, x: pet.x + pet.vx * dt, y: pet.y + vy * dt };
  if (vy < 0) {
    return next;
  }
  const perch = findPerch(world, pet.perch);
  const center = next.x + world.size.width / 2;
  if (
    perch &&
    center >= perch.left &&
    center <= perch.right &&
    next.y >= perch.top &&
    pet.y <= perch.top + 1
  ) {
    return { ...to(next, "perch"), y: perch.top, vx: 0, vy: 0, ground: "perch" };
  }
  const ground = groundOf(
    { ...next, ground: next.ground === "perch" ? "shelf" : next.ground },
    world,
  );
  if (ground && next.y >= ground.y) {
    return {
      ...to(next, "idle"),
      y: ground.y,
      x: clamp(next.x, ground.left, ground.right),
      vx: 0,
      vy: 0,
      ground: next.ground === "perch" ? "shelf" : next.ground,
      perch: null,
    };
  }
  return next;
}

function land(state: PetState, world: PetWorld): PetState {
  const pet = leavePerch(state);
  const ground = groundOf({ ...pet, ground: world.shelf ? pet.ground : "floor" }, world) ?? {
    left: MARGIN,
    right: world.width - world.size.width - MARGIN,
    y: world.floorY,
  };
  return {
    ...to(pet, "idle"),
    ground: world.shelf ? pet.ground : "floor",
    x: clamp(pet.x, ground.left, ground.right),
    y: ground.y,
    vx: 0,
    vy: 0,
    perch: null,
  };
}

function groundOf(pet: PetState, world: PetWorld) {
  if (pet.ground === "perch") {
    const perch = findPerch(world, pet.perch);
    return perch ? { left: perch.left, right: perch.right - world.size.width, y: perch.top } : null;
  }
  if (pet.ground === "shelf") {
    return world.shelf
      ? {
          left: world.shelf.left + MARGIN,
          right: world.shelf.right - world.size.width - MARGIN,
          y: world.shelf.y,
        }
      : null;
  }
  return { left: MARGIN, right: world.width - world.size.width - MARGIN, y: world.floorY };
}

function pointerNear(pet: PetState, world: PetWorld, groundY: number) {
  const pointer = world.pointer;
  if (!pointer || pet.ground === "perch") {
    return null;
  }
  const center = pet.x + world.size.width / 2;
  return Math.abs(pointer.x - center) < CHASE_REACH_X &&
    pointer.y > groundY - CHASE_REACH_Y &&
    pointer.y < groundY + 24
    ? pointer
    : null;
}

function findPerch(world: PetWorld, id: string | null): PetPerch | null {
  return id ? (world.perches.find((candidate) => candidate.id === id) ?? null) : null;
}

function leavePerch(pet: PetState): PetState {
  return pet.ground === "perch" ? { ...pet, ground: "shelf", perch: null } : pet;
}

function centerOn(perch: PetPerch, width: number): number {
  return (perch.left + perch.right) / 2 - width / 2;
}

function to(pet: PetState, mode: PetMode): PetState {
  return pet.mode === mode ? pet : { ...pet, mode, elapsed: 0 };
}

function clamp(value: number, min: number, max: number): number {
  return max < min ? min : Math.min(max, Math.max(min, value));
}
