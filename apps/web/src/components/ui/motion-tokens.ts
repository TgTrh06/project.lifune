/**
 * Verune-inspired GPU-friendly spring and easing tokens for silky 60fps micro-interactions.
 */
export const SOFT_EASE = [0.22, 1, 0.36, 1] as const;

export const UI_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 36,
  mass: 0.78,
};

export const FOLDER_TAB_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.72,
};

export const NAV_PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 34,
  mass: 0.65,
};

export const DRAWER_TRANSITION = {
  duration: 0.22,
  ease: SOFT_EASE,
};

export const VIEW_TRANSITION = {
  duration: 0.2,
  ease: SOFT_EASE,
};

export const BOUNCY_SPRING = FOLDER_TAB_SPRING;
export const SNAPPY_SPRING = NAV_PILL_SPRING;
export const GENTLE_SPRING = UI_SPRING;
export const POPOVER_SPRING = UI_SPRING;
export const SQUISH_TAP = { scale: 0.96 };
