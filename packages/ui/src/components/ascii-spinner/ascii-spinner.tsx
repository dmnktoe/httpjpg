"use client";

import { useEffect, useState } from "react";

export function AsciiSpinner() {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setFrame((current) => current + 1), SPINNER_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return SPINNER_FRAMES[frame % SPINNER_FRAMES.length];
}

const SPINNER_FRAMES = ["|", "/", "-", "\\"] as const;

const SPINNER_INTERVAL_MS = 120;
