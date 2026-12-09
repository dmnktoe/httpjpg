"use client";

import { m, useInView, type UseInViewOptions, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { css } from "styled-system/css";
import { token } from "styled-system/tokens";
import type { SystemStyleObject } from "styled-system/types";

export interface ShimmeringTextProps {
  text: string;
  duration?: number;
  delay?: number;
  repeat?: boolean;
  repeatDelay?: number;
  startOnView?: boolean;
  once?: boolean;
  inViewMargin?: UseInViewOptions["margin"];
  spread?: number;
  color?: string;
  shimmerColor?: string;
  css?: SystemStyleObject;
}

const shimmerStyles = css({
  // `inline-block` breaks a surrounding underline and the baseline.
  display: "inline",
  // The base gradient paints `currentColor`, the inherited text colour, so the fill is transparent, not `color`.
  WebkitTextFillColor: "transparent",
  backgroundSize: "250% 100%, auto",
  backgroundRepeat: "no-repeat, padding-box",
  backgroundClip: "text",
});

export function ShimmeringText({
  text,
  duration = 2,
  delay = 0,
  repeat = true,
  repeatDelay = 0.5,
  startOnView = true,
  once = false,
  inViewMargin,
  spread = 2,
  color = "currentColor",
  shimmerColor = token.var("colors.primary.300"),
  css: cssProp,
}: ShimmeringTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once, margin: inViewMargin });
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <span ref={ref} className={cssProp && css(cssProp)} style={{ color }}>
        {text}
      </span>
    );
  }

  const spreadPx = text.length * spread;
  const sweep = `linear-gradient(90deg, transparent calc(50% - ${spreadPx}px), ${shimmerColor}, transparent calc(50% + ${spreadPx}px))`;
  const base = `linear-gradient(${color}, ${color})`;
  const shouldAnimate = !startOnView || isInView;

  return (
    <m.span
      ref={ref}
      className={cssProp ? `${shimmerStyles} ${css(cssProp)}` : shimmerStyles}
      style={{ backgroundImage: `${sweep}, ${base}`, WebkitBackgroundClip: "text" }}
      initial={{ backgroundPosition: "100% center", opacity: 0 }}
      animate={shouldAnimate ? { backgroundPosition: "0% center", opacity: 1 } : {}}
      transition={{
        backgroundPosition: {
          repeat: repeat ? Infinity : 0,
          repeatDelay,
          duration,
          delay,
          ease: "linear",
        },
        opacity: { duration: 0.3, delay },
      }}
    >
      {text}
    </m.span>
  );
}
