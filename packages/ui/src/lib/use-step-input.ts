import { type KeyboardEvent, useRef, type WheelEvent } from "react";

export interface StepInput {
  onWheel: (event: WheelEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

export function useStepInput(step: (by: 1 | -1) => void): StepInput {
  const wheel = useRef({ delta: 0, until: 0 });

  const handleWheel = (event: WheelEvent) => {
    const now = event.timeStamp;
    if (now < wheel.current.until) {
      return;
    }
    wheel.current.delta += event.deltaY;
    if (Math.abs(wheel.current.delta) >= WHEEL_STEP) {
      step(wheel.current.delta > 0 ? 1 : -1);
      wheel.current = { delta: 0, until: now + WHEEL_PAUSE_MS };
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
  };

  return { onWheel: handleWheel, onKeyDown: handleKeyDown };
}

const WHEEL_STEP = 40;
const WHEEL_PAUSE_MS = 140;
