import type { Variants } from "framer-motion";

import { motionTokens } from "./tokens";

export const revealVariants: Variants = {
  hidden: { opacity: 0, y: motionTokens.distance.enter },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionTokens.duration.standard,
      ease: motionTokens.ease.standard,
    },
  },
};

export const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: motionTokens.duration.micro,
      staggerChildren: 0.04,
    },
  },
};

export const staggerItemVariants: Variants = revealVariants;

export const swapVariants: Variants = {
  initial: { opacity: 0, y: motionTokens.distance.subtle, filter: "blur(2px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: motionTokens.duration.fast,
      ease: "easeInOut",
    },
  },
  exit: {
    opacity: 0,
    y: -motionTokens.distance.subtle,
    filter: "blur(2px)",
    transition: {
      duration: motionTokens.duration.micro,
      ease: "easeInOut",
    },
  },
};
