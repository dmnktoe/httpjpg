/** Layers step by 20 to leave room for new ones without renumbering. */
export const zIndex = {
  hide: -1,
  base: 0,
  floating: 10,
  docked: 20,
  slideshow: 40,
  widget: 60,
  header: 80,
  dropdown: 100,
  sticky: 120,
  overlay: 220,
  modal: 240,
  banner: 240,
  popover: 260,
  toast: 280,
  previewBadge: 290,
  mobileMenu: 300,
  tooltip: 300,
  mobileMenuButton: 320,
  previewImage: 340,
  commandPalette: 350,
  lightbox: 355,
  cookieBanner: 360,
  mouseEffects: 380,
  cursor: 400,
} as const;

export type ZIndexKey = keyof typeof zIndex;
export type ZIndexValue = (typeof zIndex)[ZIndexKey];
