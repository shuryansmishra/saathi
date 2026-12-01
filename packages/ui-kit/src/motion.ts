export const motionPresets = {
  ease: [0.25, 0.1, 0.25, 1],
  durationSlow: 0.6,
  durationNormal: 0.4,
  breathing: {
    scale: [1, 1.04, 1],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  pulse: {
    scale: [1, 1.15, 1],
    opacity: [0.6, 0.2, 0.6],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
} as const;
