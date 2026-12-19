import type { Transition } from "framer-motion";

import { motionTokens } from "./tokens";

/** Shared timing curves for interactive overlays and content swaps. */
export const motionTransitions = {
  enter: {
    duration: motionTokens.duration.standard,
    ease: motionTokens.ease.standard,
  } satisfies Transition,
  exit: {
    duration: motionTokens.duration.fast,
    ease: motionTokens.ease.standard,
  } satisfies Transition,
  panel: {
    duration: motionTokens.duration.complex,
    ease: motionTokens.ease.standard,
  } satisfies Transition,
  page: {
    duration: motionTokens.duration.page,
    ease: motionTokens.ease.standard,
  } satisfies Transition,
} as const;
