"use client";

import { useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { lazy, type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { css } from "styled-system/css";

import { useDockToy } from "@/components/providers/dock-provider";
import {
  carry,
  createPet,
  drop,
  type PetPose,
  type PetState,
  type PetWorld,
  poseOf,
  startle,
  stepPet,
} from "@/lib/dock-pet/pet";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

import { DockPetSprite } from "./dock-pet-sprite";

const DockPetMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.DockPetMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const DRAG_THRESHOLD_PX = 4;
const outFlag = createVisitFlag("httpjpg:dock-pet-out");

export function DockPet() {
  const mounted = useHasMounted();
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const out = useVisitFlag(outFlag);
  const reduced = useMediaQuery(REDUCED_QUERY) === true;
  const enabled = mounted && floating;

  useDockToy({
    id: "pet",
    label: "pet",
    openLabel: out ? "Call the pet home" : "Let the pet out",
    tile: <DockPetMiniature home={!out} />,
    enabled,
    onOpen: () => (out ? callHome(reduced) : outFlag.write(true)),
  });

  if (!enabled || !out) {
    return null;
  }
  return <PetLayer reduced={reduced} />;
}

interface PetLayerProps {
  reduced: boolean;
}

function PetLayer({ reduced }: PetLayerProps) {
  const spriteRef = useRef<HTMLButtonElement>(null);
  const stateRef = useRef<PetState | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const pressRef = useRef<Press | null>(null);
  const [pose, setPose] = useState<PetPose>("sit");

  useEffect(() => {
    const world = readWorld(null, reduced);
    const basket = basketRect();
    const x = basket ? basket.left + basket.width / 2 - world.size.width / 2 : world.width / 2;
    const pet = createPet(x, world.shelf?.y ?? world.floorY, world.shelf ? "shelf" : "floor");
    stateRef.current = reduced ? pet : { ...pet, mode: "hop", vy: -420, vx: -90, facing: -1 };
    paint(spriteRef.current, stateRef.current, world);

    const handleMove = (event: globalThis.PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
    };
    const handleLeave = () => {
      pointerRef.current = null;
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);

    let frame = 0;
    let last = performance.now();
    let shown: PetPose = "sit";
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const current = readWorld(pointerRef.current, reduced);
      const next = stepPet(stateRef.current ?? pet, current, dt);
      stateRef.current = next;
      paint(spriteRef.current, next, current);
      const nextPose = poseOf(next);
      if (nextPose !== shown) {
        shown = nextPose;
        setPose(nextPose);
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame?.(tick) ?? 0;

    return () => {
      window.cancelAnimationFrame?.(frame);
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [reduced]);

  const update = (next: PetState) => {
    stateRef.current = next;
    paint(spriteRef.current, next, readWorld(pointerRef.current, reduced));
    setPose(poseOf(next));
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const state = stateRef.current;
    if (event.button !== 0 || !state) {
      return;
    }
    pressRef.current = {
      x: event.clientX,
      y: event.clientY,
      offsetX: event.clientX - state.x,
      offsetY: event.clientY - state.y,
      dragging: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const press = pressRef.current;
    const state = stateRef.current;
    if (!press || !state) {
      return;
    }
    if (
      !press.dragging &&
      Math.hypot(event.clientX - press.x, event.clientY - press.y) >= DRAG_THRESHOLD_PX
    ) {
      press.dragging = true;
    }
    if (press.dragging) {
      update(carry(state, event.clientX - press.offsetX, event.clientY - press.offsetY));
    }
  };

  const handlePointerUp = () => {
    const press = pressRef.current;
    const state = stateRef.current;
    pressRef.current = null;
    if (!press || !state) {
      return;
    }
    update(
      press.dragging
        ? drop(state, readWorld(pointerRef.current, reduced))
        : startle(state, reduced),
    );
  };

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const state = stateRef.current;
    if (event.detail === 0 && state) {
      update(startle(state, reduced));
    }
  };

  return (
    <button
      ref={spriteRef}
      type="button"
      aria-label="Poke the pet"
      data-dock-pet=""
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      className={PET_CLASS}
    >
      <DockPetSprite pose={pose} />
    </button>
  );
}

interface Press {
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  dragging: boolean;
}

function readWorld(pointer: { x: number; y: number } | null, reduced: boolean): PetWorld {
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const dock = document.querySelector<HTMLElement>("[data-dock]")?.getBoundingClientRect();
  const perches = Array.from(document.querySelectorAll<HTMLElement>("[data-dock-item]")).flatMap(
    (item) => {
      const id = item.dataset.dockItem;
      const slot = item.querySelector("[data-dock-slot]")?.getBoundingClientRect();
      return id && id !== "pet" && slot && slot.width > 0
        ? [{ id, left: slot.left, right: slot.right, top: slot.top + 0.125 * rem }]
        : [];
    },
  );
  return {
    shelf:
      dock && dock.width > 0
        ? {
            left: dock.left + 0.625 * rem,
            right: dock.right - 0.625 * rem,
            y: dock.bottom - 0.4375 * rem,
          }
        : null,
    floorY: window.innerHeight - 0.25 * rem,
    width: window.innerWidth,
    size: { width: 1.75 * rem, height: 1.375 * rem },
    pointer,
    perches,
    reduced,
  };
}

function paint(sprite: HTMLElement | null, state: PetState, world: PetWorld) {
  if (!sprite) {
    return;
  }
  sprite.style.transform = `translate3d(${state.x}px, ${state.y - world.size.height}px, 0)`;
  sprite.dataset.facing = state.facing === 1 ? "right" : "left";
}

function basketRect(): DOMRect | undefined {
  return document.querySelector('[data-dock-item="pet"] [data-dock-slot]')?.getBoundingClientRect();
}

function callHome(reduced: boolean) {
  const sprite = document.querySelector<HTMLElement>("[data-dock-pet]");
  const basket = basketRect();
  if (!sprite || !basket || reduced || typeof sprite.animate !== "function") {
    outFlag.write(false);
    return;
  }
  const from = sprite.getBoundingClientRect();
  const dx = basket.left + basket.width / 2 - (from.left + from.width / 2);
  const dy = basket.top + basket.height * 0.45 - (from.top + from.height / 2);
  sprite
    .animate(
      [
        { translate: "0 0", scale: "1", opacity: 1 },
        { translate: `${dx / 2}px ${Math.min(dy, 0) - 48}px`, scale: "1", opacity: 1 },
        { translate: `${dx}px ${dy}px`, scale: "0.4", opacity: 0 },
      ],
      { duration: 460, easing: "ease-in" },
    )
    .finished.then(
      () => outFlag.write(false),
      () => outFlag.write(false),
    );
}

const PET_CLASS = css({
  position: "fixed",
  top: "0",
  left: "0",
  zIndex: "header",
  display: "block",
  w: "1.75rem",
  h: "1.375rem",
  p: "0",
  bg: "transparent",
  border: "none",
  willChange: "transform",
  cursor: "grab",
  userSelect: "none",
  touchAction: "none",
  "&[data-facing=left] svg": { transform: "scaleX(-1)" },
  _active: { cursor: "grabbing" },
  _focusVisible: { outline: "2px solid", outlineColor: "#00bbf9", outlineOffset: "2px" },
});
