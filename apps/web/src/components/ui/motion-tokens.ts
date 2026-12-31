/**
 * Centralized Lifune Aquatic Bouncy Spring Tokens
 * Tuned for crisp, playful elastic bounce (~260-320ms settle) at 60fps.
 */
export const BOUNCY_SPRING = {
  type: 'spring' as const,
  stiffness: 460,
  damping: 24,
  mass: 0.72,
};

export const SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 520,
  damping: 28,
  mass: 0.65,
};

export const GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 28,
};

export const POPOVER_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 26,
  mass: 0.7,
};

export const SQUISH_TAP = {
  scaleX: 1.045,
  scaleY: 0.925,
};
