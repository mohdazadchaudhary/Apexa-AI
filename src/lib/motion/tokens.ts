import type { Transition } from "framer-motion";

export const motionTokens = {
  duration: {
    stagger: 0.04,
    micro: 0.08,
    fast: 0.15,
    standard: 0.25,
    complex: 0.35,
    page: 0.4,
  },
  distance: {
    subtle: 4,
    small: 6,
    enter: 8,
    panel: 12,
    hoverLift: 2,
    tilt: 2,
  },
  scale: {
    popover: 0.97,
    dialog: 0.96,
  },
  blur: {
    small: 2,
  },
  ease: {
    standard: [0.22, 1, 0.36, 1] as const,
    linear: "linear" as const,
  },
  spring: {
    responsive: {
      type: "spring",
      stiffness: 420,
      damping: 34,
      mass: 0.7,
    } satisfies Transition,
    gentle: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      mass: 0.8,
    } satisfies Transition,
  },
} as const;

export type MotionDuration = keyof typeof motionTokens.duration;
