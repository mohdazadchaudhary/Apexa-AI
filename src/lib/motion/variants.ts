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
      staggerChildren: motionTokens.duration.stagger,
    },
  },
};

export const staggerItemVariants: Variants = revealVariants;

export const swapVariants: Variants = {
  initial: {
    opacity: 0,
    y: motionTokens.distance.subtle,
    filter: `blur(${motionTokens.blur.small}px)`,
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: motionTokens.duration.fast,
      ease: motionTokens.ease.standard,
    },
  },
  exit: {
    opacity: 0,
    y: -motionTokens.distance.subtle,
    filter: `blur(${motionTokens.blur.small}px)`,
    transition: {
      duration: motionTokens.duration.micro,
      ease: motionTokens.ease.standard,
    },
  },
};
