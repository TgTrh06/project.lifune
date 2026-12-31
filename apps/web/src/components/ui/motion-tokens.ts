/**
 * Crisp 160ms–220ms UI transition tokens for Dreamy Minimalist Lifune.
 */
export const BOUNCY_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.75,
};

export const SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 34,
  mass: 0.7,
};

export const GENTLE_SPRING = {
  type: 'spring' as const,
  stiffness: 340,
  damping: 30,
};

export const POPOVER_SPRING = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 32,
  mass: 0.7,
};

export const SQUISH_TAP = {
  scale: 0.96,
};
