export const motionTokens = {
  duration: {
    instant: 0.12,
    fast: 0.18,
    standard: 0.26,
  },
  ease: {
    enter: [0.22, 1, 0.36, 1] as const,
    standard: [0.4, 0, 0.2, 1] as const,
  },
  blur: {
    subtle: 2,
    soft: 4,
  },
  spring: {
    snappy: { type: "spring" as const, stiffness: 520, damping: 38, mass: 0.7 },
    morph: { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.75 },
  },
};
