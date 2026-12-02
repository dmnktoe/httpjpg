"use client";

import { spacingValue } from "@httpjpg/storyblok-utils";
import type { CSSProperties, PointerEvent } from "react";
import { css } from "styled-system/css";

import { BlokPreview } from "./blok-preview";
import {
  type BuilderItem,
  blokPlugin,
  effectiveH,
  effectiveHidden,
  effectiveSpacing,
  effectiveW,
  effectiveX,
  effectiveY,
  type SpacingSet,
  type Viewport,
} from "./lib";

export interface CanvasItemProps {
  item: BuilderItem;
  viewport: Viewport;
  cols: number;
  selected: boolean;
  onSelect(): void;
  onStartDrag(mode: "move" | "resize", e: PointerEvent<HTMLElement>): void;
  onDelete(): void;
}

export function CanvasItem({
  item,
  viewport,
  cols,
  selected,
  onSelect,
  onStartDrag,
  onDelete,
}: CanvasItemProps) {
  const def = blokPlugin(item.type);
  const w = Math.min(effectiveW(item, viewport), cols);
  const h = effectiveH(item, viewport);
  const itemY = effectiveY(item, viewport);
  const itemX = effectiveX(item, viewport);
  const x = Math.min(itemX, Math.max(0, cols - w));
  const spacing = effectiveSpacing(item, viewport);
  const hidden = effectiveHidden(item, viewport);

  return (
    <div
      className={css({
        position: "relative",
        boxSizing: "border-box",
        color: "pageFg",
        opacity: hidden ? 0.35 : 1,
        bg: "pageBg",
        border: "1px solid",
        borderColor: selected ? "pageFg" : "pageBorder",
        borderStyle: hidden ? "dashed" : "solid",
        boxShadow: selected ? "inset 0 0 0 1px {colors.pageFg}" : "none",
      })}
      style={{
        gridColumn: `${x + 1} / span ${w}`,
        gridRow: `${itemY + 1} / span ${h}`,
        alignSelf: item.alignSelf || undefined,
        justifySelf: item.justifySelf || undefined,
        ...marginStyle(spacing),
      }}
    >
      <button
        type="button"
        aria-label={`${def?.label ?? item.type} block`}
        onPointerDown={(e) => onStartDrag("move", e)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onKeyDown={(e) => {
          if (e.key === "Delete" || e.key === "Backspace") {
            if (selected) onDelete();
          }
        }}
        className={css({
          position: "relative",
          boxSizing: "border-box",
          display: "block",
          width: "100%",
          height: "100%",
          color: "pageFg",
          textAlign: "left",
          cursor: "move",
          userSelect: "none",
          touchAction: "none",
          overflow: "hidden",
          all: "unset",
        })}
        style={paddingStyle(spacing)}
      >
        <div
          className={css({
            position: "absolute",
            top: 0,
            left: 0,
            zIndex: 2,
            display: "flex",
            alignItems: "center",
            gap: 1,
            padding: "1px 6px",
            color: "pageBg",
            opacity: selected ? 1 : 0.5,
            fontFamily: "mono",
            fontSize: "sm",
            textTransform: "uppercase",
            bg: "pageFg",
            pointerEvents: "none",
          })}
        >
          <span>{def?.label ?? item.type}</span>
          <span>
            · {w}×{h}
          </span>
        </div>
        <BlokPreview item={item} />
      </button>
      {selected && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className={css({
            position: "absolute",
            top: 1,
            right: 1,
            zIndex: 3,
            width: "20px",
            height: "20px",
            color: "pageFg",
            fontSize: "sm",
            lineHeight: 1,
            bg: "pageBg",
            border: "1px solid",
            borderColor: "pageFg",
            cursor: "pointer",
            _hover: { color: "pageBg", bg: "pageFg" },
          })}
          aria-label="Delete"
        >
          ×
        </button>
      )}
      <button
        type="button"
        aria-label="Resize"
        onPointerDown={(e) => {
          e.stopPropagation();
          onStartDrag("resize", e);
        }}
        onClick={(e) => e.stopPropagation()}
        className={css({
          position: "absolute",
          right: "-1px",
          bottom: "-1px",
          zIndex: 3,
          width: "14px",
          height: "14px",
          opacity: selected ? 1 : 0.4,
          bg: "pageFg",
          cursor: "se-resize",
          touchAction: "none",
          all: "unset",
          _hover: { opacity: 1 },
        })}
      />
    </div>
  );
}

function marginStyle(s: SpacingSet): CSSProperties {
  return {
    marginTop: spacingValue(s.mt),
    marginBottom: spacingValue(s.mb),
    marginLeft: spacingValue(s.ml),
    marginRight: spacingValue(s.mr),
  };
}

function paddingStyle(s: SpacingSet): CSSProperties {
  return {
    paddingTop: spacingValue(s.pt) ?? "4px",
    paddingBottom: spacingValue(s.pb) ?? "4px",
    paddingLeft: spacingValue(s.pl) ?? "4px",
    paddingRight: spacingValue(s.pr) ?? "4px",
  };
}
