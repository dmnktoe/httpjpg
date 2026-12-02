"use client";

import { FloatingWidget, Image, useHasMounted, useMediaQuery } from "@httpjpg/ui";
import { lazy } from "react";
import { css } from "styled-system/css";

import { useDockItem } from "@/components/providers/dock-provider";
import { createVisitFlag, useVisitFlag } from "@/lib/visit-flag";

export interface PSNCardProps {
  username?: string;
}

const PsnCardMiniature = lazy(() =>
  import("@/components/providers/dock-tiles").then((tiles) => ({
    default: tiles.PsnCardMiniature,
  })),
);

const FLOATING_QUERY = "(min-width: 64rem)";
const minimizedFlag = createVisitFlag("httpjpg:psn-card-minimized", true);

export function PSNCard({ username }: PSNCardProps) {
  const mounted = useHasMounted();
  const minimized = useVisitFlag(minimizedFlag);
  const floating = useMediaQuery(FLOATING_QUERY) === true;
  const dock = useDockItem({
    id: "psn",
    label: "psn",
    openLabel: "Open the PSN card again",
    tile: <PsnCardMiniature src={username ? psnCardUrl(username) : undefined} />,
    minimized,
    enabled: mounted && floating && Boolean(username),
    getWindow: () => document.querySelector<HTMLElement>("[data-psn-card]"),
    getFocusTarget: () => document.querySelector<HTMLElement>("[data-psn-card-minimize]"),
    setMinimized: minimizedFlag.write,
  });

  if (!mounted || !username) {
    return null;
  }

  return (
    <FloatingWidget
      data-psn-card=""
      data-minimized={dock.hidden || undefined}
      aria-hidden={dock.hidden || undefined}
      inert={dock.hidden || undefined}
      floatingQuery={FLOATING_QUERY}
      css={{
        position: "fixed",
        top: "0",
        left: "0",
        zIndex: "widget",
        display: "none",
        w: "15.625rem",
        cursor: "grab",
        userSelect: "none",
        touchAction: "none",
        lg: { display: "block" },
        "&[data-minimized]": { visibility: "hidden" },
      }}
    >
      <Image
        src={psnCardUrl(username)}
        alt={`PSN Profile: ${username}`}
        css={{
          display: "block",
          width: "100%",
          height: "auto",
        }}
        draggable={false}
      />
      {floating && dock.minimize && (
        <button
          type="button"
          data-psn-card-minimize=""
          aria-label="Minimize the PSN card"
          title="Minimize"
          onClick={dock.minimize}
          className={MINIMIZE_CLASS}
        >
          <svg aria-hidden="true" viewBox="0 0 10 10" className={GLYPH_CLASS}>
            <path d="M2.5 5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </FloatingWidget>
  );
}

function psnCardUrl(username: string): string {
  return `https://card.psnprofiles.com/1/${username}.png`;
}

const MINIMIZE_CLASS = css({
  position: "absolute",
  top: "0.375rem",
  right: "0.375rem",
  display: "grid",
  placeItems: "center",
  w: "1.125rem",
  h: "1.125rem",
  p: "0",
  color: "white",
  opacity: 0,
  bg: "rgba(0, 0, 0, 0.55)",
  border: "1px solid rgba(255, 255, 255, 0.5)",
  borderRadius: "full",
  boxShadow: "0 1px 4px rgba(0, 0, 0, 0.35)",
  backdropFilter: "blur(6px)",
  transform: "scale(0.6)",
  transition: "opacity 0.15s ease, transform 0.15s ease, filter 0.15s ease",
  cursor: "pointer",
  "[data-psn-card]:hover &, [data-psn-card]:focus-within &": { opacity: 1, transform: "scale(1)" },
  _hover: { filter: "brightness(1.15)" },
  _active: { transform: "scale(0.88)" },
  _focusVisible: { outline: "2px solid white", outlineOffset: "2px" },
  "@media (hover: none)": { opacity: 1, transform: "none" },
});

const GLYPH_CLASS = css({ w: "0.625rem", h: "0.625rem" });
