export const DOCK_SLOT_REM = 2.5;

const MAX_SCALE = 1.7;
const REACH = 2.25;

export function dockMagnification(distance: number): number {
  const reach = Math.abs(distance) / REACH;
  if (!Number.isFinite(reach) || reach >= 1) {
    return 1;
  }
  return 1 + (MAX_SCALE - 1) * Math.cos((reach * Math.PI) / 2) ** 2;
}
