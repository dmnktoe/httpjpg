/** Slot edge at rest; a minimized window's miniature is drawn at this size. */
export const DOCK_SLOT_REM = 2.5;

const MAX_SCALE = 1.7;
// In slot widths: the item under the pointer grows most, its neighbours less, the rest not at all.
const REACH = 2.25;

/** How much an item grows with the pointer `distance` slot widths from its centre. */
export function dockMagnification(distance: number): number {
  const reach = Math.abs(distance) / REACH;
  if (!Number.isFinite(reach) || reach >= 1) {
    return 1;
  }
  return 1 + (MAX_SCALE - 1) * Math.cos((reach * Math.PI) / 2) ** 2;
}
