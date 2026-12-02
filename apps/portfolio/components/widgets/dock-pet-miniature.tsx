import { css } from "styled-system/css";

import { BASKET_ROWS, CUSHION_ROW, petRows } from "@/lib/dock-pet/pixels";

import { DockPetPixels } from "./dock-pet-pixels";

export interface DockPetMiniatureProps {
  home: boolean;
}

export function DockPetMiniature({ home }: DockPetMiniatureProps) {
  return (
    <span data-dock-pet-miniature="" data-home={home || undefined} className={FRAME_CLASS}>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 18"
        shapeRendering="crispEdges"
        className={ICON_CLASS}
      >
        <DockPetPixels rows={[CUSHION_ROW]} y={11} />
        {home && <DockPetPixels rows={petRows("sleep").slice(0, 9)} x={3} y={3} />}
        <DockPetPixels rows={BASKET_ROWS} y={12} />
        {home && (
          <text x="17" y="4" className={Z_CLASS}>
            z
          </text>
        )}
      </svg>
    </span>
  );
}

const FRAME_CLASS = css({
  display: "flex",
  justifyContent: "center",
  alignItems: "flex-end",
  w: "full",
  h: "full",
});

const ICON_CLASS = css({
  display: "block",
  w: "full",
  h: "auto",
  filter: "drop-shadow(0 0.125rem 0.1875rem rgba(0, 0, 0, 0.35))",
});

const Z_CLASS = css({ fontFamily: "mono", fontSize: "4px", fontWeight: "bold", fill: "#00bbf9" });
