"use client";

import { Box, playGenie } from "@httpjpg/ui";
import { Dock } from "@httpjpg/ui/dock";
import { lazy, Suspense, useLayoutEffect } from "react";

import type { DockEntry, DockLinkEntry, DockMotion } from "./dock-provider";

export interface DockStageProps {
  items: DockEntry[];
  links?: DockLinkEntry[];
  motions: DockMotion[];
  onSettle: (motion: DockMotion) => void;
  onOpen: (id: string) => void;
  onMinimizeAll?: () => void;
}

const MinimizeAllMiniature = lazy(() =>
  import("./dock-tiles").then((tiles) => ({ default: tiles.MinimizeAllMiniature })),
);

export function DockStage({
  items,
  links = [],
  motions,
  onSettle,
  onOpen,
  onMinimizeAll,
}: DockStageProps) {
  return (
    <Box
      css={{
        position: "fixed",
        bottom: "0",
        left: "50%",
        zIndex: "widget",
        transform: "translateX(-50%)",
      }}
    >
      <Dock
        items={[
          ...items.map((item) => ({
            id: item.id,
            label: item.label,
            openLabel: item.openLabel,
            content: <Suspense fallback={null}>{item.tile}</Suspense>,
            empty: motions.some((motion) => motion.id === item.id && !motion.fade),
          })),
          ...links.map((link) => ({
            id: link.id,
            label: link.label,
            openLabel: link.openLabel,
            href: link.href,
            content: <Suspense fallback={null}>{link.tile}</Suspense>,
          })),
          ...(onMinimizeAll
            ? [
                {
                  id: MINIMIZE_ALL_ID,
                  label: "minimize all",
                  openLabel: "Minimize all windows",
                  action: true,
                  content: (
                    <Suspense fallback={null}>
                      <MinimizeAllMiniature />
                    </Suspense>
                  ),
                },
              ]
            : []),
        ]}
        onOpen={(id) => (id === MINIMIZE_ALL_ID ? onMinimizeAll?.() : onOpen(id))}
      />
      {motions.map((motion) => (
        <DockGenie
          key={motion.id}
          motion={motion}
          entry={items.find((item) => item.id === motion.id)}
          onSettle={onSettle}
        />
      ))}
    </Box>
  );
}

interface DockGenieProps {
  motion: DockMotion;
  entry: DockEntry | undefined;
  onSettle: (motion: DockMotion) => void;
}

function DockGenie({ motion, entry, onSettle }: DockGenieProps) {
  useLayoutEffect(() => {
    const frame = entry?.getWindow();
    const slot = document.querySelector<HTMLElement>(
      `[data-dock-item="${motion.id}"] [data-dock-slot]`,
    );
    const target = slot?.querySelector<HTMLElement>("[data-dock-target]") ?? slot;
    let active = true;
    const playback =
      frame && target
        ? playGenie(frame, target.getBoundingClientRect(), {
            direction: motion.direction,
            bleed: entry?.bleed,
            fade: motion.fade,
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

  return null;
}

const MINIMIZE_ALL_ID = "minimize-all";
