export const easeOut = [0.16, 1, 0.3, 1] as const;
export const easeSoft = [0.22, 1, 0.36, 1] as const;

export const springSoft = { type: "spring" as const, stiffness: 180, damping: 22, mass: 0.8 };
export const springSnappy = { type: "spring" as const, stiffness: 260, damping: 20 };

export const fadeUp = {
  hidden: { opacity: 0, y: 36, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export const fadeScale = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1 },
};

export const wordReveal = {
  hidden: { opacity: 0, y: "0.55em" },
  show: { opacity: 1, y: 0 },
};

/** Intersection: the block must really enter the screen, not the whole page. */
export const scrollViewport = {
  once: true,
  amount: 0.35,
  margin: "-12% 0px -12% 0px",
} as const;
