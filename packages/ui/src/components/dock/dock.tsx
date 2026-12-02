"use client";

import {
  animate,
  AnimatePresence,
  m,
  type MotionValue,
  PresenceContext,
  useMotionValue,
  usePresence,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { css } from "styled-system/css";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";
import { DOCK_SLOT_REM, dockMagnification } from "./lib";

export interface DockItem {
  id: string;
  label: string;
  openLabel?: string;
  content: ReactNode;
  empty?: boolean;
  href?: string;
}

export interface DockProps {
  items: DockItem[];
  onOpen: (id: string) => void;
  label?: string;
  css?: SystemStyleObject;
}

const WINDOW_FONT =
  '"Lucida Grande", "Lucida Sans Unicode", "Helvetica Neue", Helvetica, Arial, sans-serif';

export function Dock(props: DockProps) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {props.items.length > 0 && (
        <m.div
          key="dock"
          data-dock-presence=""
          initial={false}
          animate={SHOWN}
          exit={reduced ? FADED : SUNK}
          transition={reduced ? FADE_TRANSITION : SINK_TRANSITION}
        >
          <DockShelf {...props} />
        </m.div>
      )}
    </AnimatePresence>
  );
}

function DockShelf({ items, onOpen, label = "Dock", css: cssProp }: DockProps) {
  const pointerX = useMotionValue(Number.POSITIVE_INFINITY);
  const unitRef = useRef(16 * DOCK_SLOT_REM);
  const windows = items.filter((item) => !item.href);
  const links = items.filter((item) => item.href);

  const measureUnit = () => {
    const rootSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    unitRef.current = (rootSize || 16) * DOCK_SLOT_REM;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") {
      pointerX.set(event.clientX);
    }
  };

  return (
    <Box
      as="fieldset"
      aria-label={label}
      data-dock=""
      onPointerEnter={measureUnit}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => pointerX.set(Number.POSITIVE_INFINITY)}
      css={{
        position: "relative",
        display: "flex",
        alignItems: "flex-end",
        minW: "0",
        m: "0",
        px: "0.625rem",
        pt: "0",
        pb: "0.4375rem",
        border: "none",
        fontFamily: WINDOW_FONT,
        lineHeight: "none",
        ...cssProp,
      }}
    >
      <Box
        as="span"
        aria-hidden="true"
        data-dock-shelf=""
        css={{
          position: "absolute",
          right: "0",
          bottom: "0",
          left: "0",
          h: "1rem",
          animation: "fadeInUp 0.25s ease-out",
          pointerEvents: "none",
        }}
      >
        <Box
          as="span"
          css={{
            position: "absolute",
            inset: "0",
            bg: "linear-gradient(to bottom, rgba(255, 255, 255, 0.55) 0%, rgba(214, 221, 231, 0.7) 45%, rgba(160, 170, 186, 0.8) 100%)",
            borderTop: "1px solid rgba(255, 255, 255, 0.95)",
            boxShadow: "inset 0 1px 0 rgba(120, 130, 146, 0.35)",
            backdropFilter: "blur(6px)",
            clipPath: "polygon(0.875rem 0, calc(100% - 0.875rem) 0, 100% 100%, 0 100%)",
          }}
        />
        <Box
          as="span"
          css={{
            position: "absolute",
            right: "0",
            bottom: "0",
            left: "0",
            h: "0.1875rem",
            bg: "linear-gradient(to bottom, #ffffff 0%, #d4d9e1 45%, #8e97a4 100%)",
          }}
        />
      </Box>
      <AnimatePresence initial={false}>
        {windows.map((item) => (
          <DockSlot
            key={item.id}
            item={item}
            pointerX={pointerX}
            unitRef={unitRef}
            onOpen={onOpen}
          />
        ))}
      </AnimatePresence>
      {links.length > 0 && (
        <span aria-hidden="true" data-dock-separator="" className={SEPARATOR_CLASS} />
      )}
      <AnimatePresence initial={false}>
        {links.map((item) => (
          <DockSlot
            key={item.id}
            item={item}
            pointerX={pointerX}
            unitRef={unitRef}
            onOpen={onOpen}
          />
        ))}
      </AnimatePresence>
    </Box>
  );
}

interface DockSlotProps {
  item: DockItem;
  pointerX: MotionValue<number>;
  unitRef: RefObject<number>;
  onOpen: (id: string) => void;
}

function DockSlot({ item, pointerX, unitRef, onOpen }: DockSlotProps) {
  const reduced = useReducedMotion();
  const [isPresent, safeToRemove] = usePresence();
  const arrivedWithDock = useContext(PresenceContext)?.initial === false;
  const [opensFromZero] = useState(() => !arrivedWithDock && !reduced);
  const presence = useMotionValue(opensFromZero ? 0 : 1);
  const buttonRef = useRef<HTMLElement>(null);
  const bounceRef = useRef<HTMLSpanElement>(null);
  const echoRef = useRef<HTMLSpanElement>(null);
  const bouncingRef = useRef(false);
  const target = useTransform(pointerX, (x) => {
    const box = buttonRef.current?.getBoundingClientRect();
    if (reduced || !box || !Number.isFinite(x)) {
      return 1;
    }
    return dockMagnification((x - (box.left + box.width / 2)) / unitRef.current);
  });
  const scale = useSpring(target, SPRING);
  const size = useTransform(scale, (value) => `${DOCK_SLOT_REM * value}rem`);
  const width = useTransform(
    [scale, presence],
    ([value, open]: number[]) => `${DOCK_SLOT_REM * value * open}rem`,
  );
  const margin = useTransform(presence, (open) => `${SLOT_MARGIN_REM * open}rem`);
  const mirrored = useTransform(scale, (value) => -value);

  useEffect(() => {
    const target = isPresent ? 1 : 0;
    if (reduced || presence.get() === target) {
      presence.set(target);
      if (!isPresent) {
        safeToRemove?.();
      }
      return;
    }
    const opening = animate(presence, target, PRESENCE_TRANSITION);
    if (!isPresent) {
      opening.then(() => safeToRemove?.());
    }
    return () => opening.stop();
  }, [isPresent]);

  const open = () => {
    if (item.href) {
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      onOpen(item.id);
    }
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (item.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) {
      return;
    }
    if (bouncingRef.current) {
      event.preventDefault();
      return;
    }
    const bounce = reduced ? undefined : bounceRef.current?.animate?.(BOUNCE, BOUNCE_TIMING);
    if (!bounce) {
      if (!item.href) {
        onOpen(item.id);
      }
      return;
    }
    event.preventDefault();
    bouncingRef.current = true;
    echoRef.current?.animate?.(BOUNCE_ECHO, BOUNCE_TIMING).finished.catch(noop);
    bounce.finished.then(open, noop).finally(() => {
      bouncingRef.current = false;
    });
  };

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    if (!isFocusVisible(event.currentTarget)) {
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set(box.left + box.width / 2);
  };

  const shared = {
    "data-dock-item": item.id,
    "data-empty": item.empty || undefined,
    onClick: handleClick,
    onFocus: handleFocus,
    onBlur: () => pointerX.set(Number.POSITIVE_INFINITY),
    inert: !isPresent || undefined,
    className: ITEM_CLASS,
    style: {
      width,
      height: size,
      marginLeft: margin,
      marginRight: margin,
      opacity: presence,
    },
  };
  const inner = (
    <>
      <span aria-hidden="true" data-dock-label="" className={LABEL_CLASS}>
        {item.label}
      </span>
      <span aria-hidden="true" data-dock-reflection="" className={REFLECTION_CLASS}>
        <m.span className={MIRROR_CLASS} style={{ scaleX: scale, scaleY: mirrored }}>
          <span ref={echoRef} className={CONTENT_CLASS}>
            {item.content}
          </span>
        </m.span>
      </span>
      <m.span data-dock-slot="" className={SLOT_CLASS} style={{ scale }}>
        <span ref={bounceRef} className={CONTENT_CLASS}>
          {item.content}
        </span>
      </m.span>
    </>
  );

  if (item.href) {
    return (
      <m.a
        ref={buttonRef as RefObject<HTMLAnchorElement>}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={item.openLabel ?? `Open ${item.label}`}
        data-dock-link=""
        {...shared}
      >
        {inner}
      </m.a>
    );
  }

  return (
    <m.button
      ref={buttonRef as RefObject<HTMLButtonElement>}
      type="button"
      aria-label={item.openLabel ?? `Open ${item.label} again`}
      {...shared}
    >
      {inner}
      <span aria-hidden="true" data-dock-light="" className={LIGHT_CLASS} />
    </m.button>
  );
}

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

function noop() {}

const SPRING = { stiffness: 420, damping: 30, mass: 0.5 };

const SHOWN = { y: 0, opacity: 1 };

const SUNK = { y: "110%", opacity: 0 };

const FADED = { opacity: 0 };

const SINK_TRANSITION = { duration: 0.32, ease: [0.4, 0, 1, 1] } as const;

const FADE_TRANSITION = { duration: 0.15 } as const;

const PRESENCE_TRANSITION = { type: "spring", stiffness: 260, damping: 32, mass: 0.8 } as const;

const SLOT_MARGIN_REM = 0.25;

const BOUNCE_TIMING: KeyframeAnimationOptions = { duration: 560 };

const BOUNCE: Keyframe[] = [
  { transform: "translateY(0)", easing: "cubic-bezier(0.25, 0.6, 0.4, 1)" },
  { transform: "translateY(-0.875rem)", offset: 0.38, easing: "cubic-bezier(0.6, 0, 0.75, 0.4)" },
  { transform: "translateY(0)", offset: 0.7, easing: "cubic-bezier(0.25, 0.6, 0.4, 1)" },
  { transform: "translateY(-0.25rem)", offset: 0.85, easing: "cubic-bezier(0.6, 0, 0.75, 0.4)" },
  { transform: "translateY(0)" },
];

const BOUNCE_ECHO: Keyframe[] = BOUNCE.map((frame) => ({
  ...frame,
  transform: String(frame.transform).replace("-", ""),
}));

const ITEM_CLASS = css({
  position: "relative",
  display: "block",
  flexShrink: 0,
  p: "0",
  bg: "transparent",
  border: "none",
  cursor: "pointer",
  "&:focus-visible": {
    borderRadius: "0.375rem",
    outline: "2px solid #5b9dd9",
    outlineOffset: "2px",
  },
  "&:hover [data-dock-label], [data-dock]:not(:hover) &:focus-visible [data-dock-label]": {
    opacity: 1,
  },
  "&:active [data-dock-slot]": { filter: "brightness(0.7)" },
  "&[data-dock-link] [data-dock-label]": {
    color: "var(--work-on-accent, white)",
    fontFamily: "mono",
    letterSpacing: "wider",
    bg: "var(--work-accent-fill, rgba(0, 0, 0, 0.72))",
    border: "1px solid var(--work-accent, rgba(255, 255, 255, 0.28))",
    boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.30), 0 0.25rem 1rem rgba(0, 0, 0, 0.3)",
    backdropFilter: "blur(20px) saturate(180%)",
  },
  "&[data-empty] [data-dock-slot], &[data-empty] [data-dock-reflection], &[data-empty] [data-dock-label]":
    { opacity: 0, transition: "none" },
});

const SLOT_CLASS = css({
  position: "absolute",
  bottom: "0",
  left: "calc(50% - 1.25rem)",
  display: "block",
  w: "2.5rem",
  h: "2.5rem",
  transformOrigin: "50% 100%",
  transition: "opacity 0.12s",
});

const CONTENT_CLASS = css({ display: "block", w: "full", h: "full" });

const SEPARATOR_CLASS = css({
  position: "relative",
  flexShrink: 0,
  alignSelf: "flex-end",
  w: "0.125rem",
  h: "1.125rem",
  mx: "0.375rem",
  mb: "-0.4375rem",
  bg: "repeating-linear-gradient(to bottom, rgba(255, 255, 255, 0.95) 0 0.125rem, rgba(110, 120, 136, 0.75) 0.125rem 0.25rem)",
  borderRadius: "full",
  animation: "fadeInUp 0.25s ease-out",
  pointerEvents: "none",
});

const REFLECTION_CLASS = css({
  position: "absolute",
  top: "100%",
  right: "0",
  left: "0",
  h: "0.25rem",
  opacity: 0.45,
  transition: "opacity 0.12s",
  pointerEvents: "none",
  overflow: "hidden",
  maskImage: "linear-gradient(to bottom, black, transparent)",
});

const MIRROR_CLASS = css({
  position: "absolute",
  top: "0",
  left: "calc(50% - 1.25rem)",
  display: "block",
  w: "2.5rem",
  h: "2.5rem",
  transformOrigin: "50% 0",
});

const LIGHT_CLASS = css({
  position: "absolute",
  bottom: "-0.3125rem",
  left: "calc(50% - 0.25rem)",
  w: "0.5rem",
  h: "0.25rem",
  bg: "radial-gradient(ellipse at center, #ffffff 0%, #dff4ff 30%, rgba(110, 190, 255, 0.8) 60%, transparent 76%)",
  borderRadius: "full",
  boxShadow: "0 0 0.375rem 0.0625rem rgba(130, 200, 255, 0.9)",
  pointerEvents: "none",
});

const LABEL_CLASS = css({
  position: "absolute",
  bottom: "calc(100% + 0.5rem)",
  left: "50%",
  px: "2",
  py: "1",
  color: "white",
  opacity: 0,
  fontSize: "0.6875rem",
  whiteSpace: "nowrap",
  bg: "rgba(0, 0, 0, 0.72)",
  borderRadius: "full",
  transform: "translateX(-50%)",
  transition: "opacity 0.15s",
  pointerEvents: "none",
  textShadow: "0 1px 1px rgba(0, 0, 0, 0.6)",
});
