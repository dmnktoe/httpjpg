import { css } from "styled-system/css";

import type { PetPose } from "@/lib/dock-pet/pet";
import { petRows } from "@/lib/dock-pet/pixels";

import { DockPetPixels } from "./dock-pet-pixels";

export interface DockPetSpriteProps {
  pose: PetPose;
}

export function DockPetSprite({ pose }: DockPetSpriteProps) {
  return (
    <span data-dock-pet-sprite="" data-pose={pose} className={FRAME_CLASS}>
      <svg
        aria-hidden="true"
        viewBox="0 0 14 11"
        shapeRendering="crispEdges"
        className={BODY_CLASS}
      >
        <DockPetPixels rows={petRows(pose)} />
      </svg>
      {pose === "sleep" && (
        <span aria-hidden="true" className={BUBBLE_CLASS}>
          z<span className={css({ fontSize: "0.625rem" })}>Z</span>
        </span>
      )}
      {pose === "surprised" && (
        <span aria-hidden="true" className={BUBBLE_CLASS}>
          !
        </span>
      )}
    </span>
  );
}

const FRAME_CLASS = css({ position: "relative", display: "block", w: "full", h: "full" });

const BODY_CLASS = css({
  display: "block",
  w: "full",
  h: "full",
  filter: "drop-shadow(0 0.0625rem 0 rgba(0, 0, 0, 0.25))",
});

const BUBBLE_CLASS = css({
  position: "absolute",
  top: "-0.75rem",
  right: "-0.5rem",
  color: "#00bbf9",
  fontFamily: "mono",
  fontSize: "0.5rem",
  fontWeight: "bold",
  lineHeight: "1",
  pointerEvents: "none",
  textShadow: "0 1px 0 #ffffff",
});
