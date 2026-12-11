"use client";

import { useEffect } from "react";

interface LockedStyles {
  htmlOverflow: string;
  htmlOverscrollBehavior: string;
  bodyPosition: string;
  bodyTop: string;
  bodyLeft: string;
  bodyRight: string;
  bodyWidth: string;
  bodyOverscrollBehavior: string;
}

// The menu and the palette can both be open, so the lock is ref-counted and only the last holder restores scroll.
let lockCount = 0;
let previous: LockedStyles | null = null;
// A rotation can shorten the page below the captured offset and another undo it, so the offset is kept apart.
let capturedScrollY = 0;
let heldScrollY = 0;
const lockListeners = new Set<() => void>();

function notifyLockListeners() {
  for (const listener of lockListeners) {
    listener();
  }
}

function acquire() {
  lockCount += 1;
  if (lockCount !== 1) {
    return;
  }
  // Freezing fires a synthetic scroll to 0 that the header veil must skip, so the count comes first.
  notifyLockListeners();
  freeze();
}

function release() {
  lockCount -= 1;
  if (lockCount !== 0) {
    return;
  }
  thaw();
  notifyLockListeners();
}

function freeze() {
  const { body, documentElement: html } = document;
  capturedScrollY = window.scrollY;
  heldScrollY = capturedScrollY;
  previous = {
    htmlOverflow: html.style.overflow,
    htmlOverscrollBehavior: html.style.overscrollBehavior,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyOverscrollBehavior: body.style.overscrollBehavior,
  };

  html.style.overflow = "hidden";
  html.style.overscrollBehavior = "none";

  body.style.position = "fixed";
  body.style.top = `${-heldScrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  body.style.overscrollBehavior = "none";

  // The listener belongs to the lock, not to each holder, so per-holder cleanup would drop it.
  window.addEventListener("resize", reclamp);
  window.addEventListener("orientationchange", reclamp);
}

function reclamp() {
  if (!previous) {
    return;
  }
  const maxScrollY = Math.max(0, document.body.scrollHeight - window.innerHeight);
  const next = Math.min(capturedScrollY, maxScrollY);
  if (next === heldScrollY) {
    return;
  }
  heldScrollY = next;
  document.body.style.top = `${-heldScrollY}px`;
}

function thaw() {
  if (!previous) {
    return;
  }
  window.removeEventListener("resize", reclamp);
  window.removeEventListener("orientationchange", reclamp);
  const { body, documentElement: html } = document;
  html.style.overflow = previous.htmlOverflow;
  html.style.overscrollBehavior = previous.htmlOverscrollBehavior;
  body.style.position = previous.bodyPosition;
  body.style.top = previous.bodyTop;
  body.style.left = previous.bodyLeft;
  body.style.right = previous.bodyRight;
  body.style.width = previous.bodyWidth;
  body.style.overscrollBehavior = previous.bodyOverscrollBehavior;
  previous = null;
  window.scrollTo(0, heldScrollY);
}

export function isBodyScrollLocked(): boolean {
  return lockCount > 0;
}

export function subscribeBodyScrollLock(listener: () => void): () => void {
  lockListeners.add(listener);
  return () => {
    lockListeners.delete(listener);
  };
}

export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) {
      return;
    }

    acquire();
    return release;
  }, [isLocked]);
}
