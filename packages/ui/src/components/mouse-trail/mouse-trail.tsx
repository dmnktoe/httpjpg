"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { token } from "styled-system/tokens";
import type { SystemStyleObject } from "styled-system/types";

import { Box } from "../box/box";

export interface MouseTrailProps {
  character?: string;
  count?: number;
  lifetime?: number;
  size?: string;
  color?: string;
  css?: SystemStyleObject;
}

interface TrailParticle {
  id: string;
  x: number;
  y: number;
  timestamp: number;
}

export function MouseTrail({
  character = "✦",
  count = 20,
  lifetime = 1000,
  size = "24px",
  color = `var(--work-accent, ${token.var("colors.pageFg")})`,
  css: cssProp,
}: MouseTrailProps) {
  const [particles, setParticles] = useState<TrailParticle[]>([]);
  const [now, setNow] = useState(0);
  const particleIdRef = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    // The loop runs only while sparkles fade: an idle page would otherwise render this every frame.
    let rafId = 0;
    let lastTime = Date.now();

    // The newest sparkle is the last to fade, so once it has the trail is empty.
    const cleanupParticles = () => {
      const t = Date.now();
      setNow(t);
      setParticles((prev) => prev.filter((p) => t - p.timestamp < lifetime));
      rafId = t - lastTime < lifetime ? requestAnimationFrame(cleanupParticles) : 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        return;
      }
      const now = Date.now();

      if (now - lastTime < 30) {
        return;
      }
      lastTime = now;

      setParticles((prev) => {
        particleIdRef.current += 1;
        const uniqueId = `${particleIdRef.current}-${now}`;

        const newParticle: TrailParticle = {
          id: uniqueId,
          x: e.clientX,
          y: e.clientY,
          timestamp: now,
        };

        const updated = [...prev, newParticle];
        if (updated.length > count) {
          updated.shift();
        }
        return updated;
      });
      if (!rafId) {
        rafId = requestAnimationFrame(cleanupParticles);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      cancelAnimationFrame(rafId);
    };
  }, [count, lifetime, prefersReducedMotion]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <Box
      css={{
        position: "fixed",
        top: 0,
        left: 0,
        w: "100%",
        h: "100%",
        pointerEvents: "none",
        zIndex: "mouseEffects",
        ...cssProp,
      }}
    >
      {particles.map((particle) => {
        const age = now - particle.timestamp;
        const opacity = Math.max(0, 1 - age / lifetime);

        return (
          <Box
            key={particle.id}
            css={{
              position: "absolute",
              fontWeight: "bold",
              transform: "translate(-50%, -50%)",
              userSelect: "none",
            }}
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              opacity,
              color,
              fontSize: size,
            }}
          >
            {character}
          </Box>
        );
      })}
    </Box>
  );
}

MouseTrail.displayName = "MouseTrail";
