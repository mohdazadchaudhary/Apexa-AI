"use client";

import { MotionConfig } from "framer-motion";

import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";

/**
 * Global motion policy: removes transform and layout movement when reduced
 * motion is requested while keeping brief opacity feedback where useful.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotionPreference();
  return <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>{children}</MotionConfig>;
}
