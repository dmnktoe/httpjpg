"use client";

import { Box, playGenie } from "@httpjpg/ui";
import { Dock } from "@httpjpg/ui/dock";
import { Suspense, useLayoutEffect, useRef } from "react";

import type { DockEntry, DockMotion } from "./dock-provider";

export interface DockStageProps {
  items: DockEntry[];
  motion: DockMotion | null;
  onSettle: (motion: DockMotion) => void;
  onOpen: (id: string) => void;
}

export function DockStage({ items, motion, onSettle, onOpen }: DockStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!motion) {
      return;
    }
    const entry = items.find((item) => item.id === motion.id);
    const frame = entry?.getWindow();
    const slot = stageRef.current?.querySelector<HTMLElement>(
      `[data-dock-item="${motion.id}"] [data-dock-slot]`,
    );
    const target = slot?.querySelector<HTMLElement>("[data-dock-target]") ?? slot;
    let active = true;
    const playback =
      frame && target
        ? playGenie(frame, target.getBoundingClientRect(), {
            direction: motion.direction,
            bleed: entry?.bleed,
          })
        : null;
    (playback?.finished ?? Promise.resolve()).then(() => {
      if (active) {
        onSettle(motion);
      }
    });
    return () => {
      active = false;
      playback?.dispose();
    };
  }, [motion]);

  if (!items.length) {
    return null;
  }

  return (
    <Box
      ref={stageRef}
      css={{
        position: "fixed",
        bottom: "0",
        left: "50%",
        zIndex: "widget",
        transform: "translateX(-50%)",
      }}
    >
      <Dock
        items={items.map((item) => ({
          id: item.id,
          label: item.label,
          openLabel: item.openLabel,
          content: <Suspense fallback={null}>{item.tile}</Suspense>,
          empty: motion?.id === item.id,
        }))}
        onOpen={onOpen}
      />
    </Box>
  );
}
