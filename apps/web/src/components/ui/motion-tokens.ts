/**
 * Centralized Lifune Aquatic Bouncy Spring Tokens
 * Tuned for playful elastic bounce (~350-450ms settle) without motion fatigue.
 */
export const BOUNCY_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 20,
  mass: 0.85,
};

export const SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 24,
  mass: 0.8,
};

export const GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 26,
};

export const POPOVER_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 23,
  mass: 0.82,
};

export const SQUISH_TAP = {
  scaleX: 1.045,
  scaleY: 0.925,
};
