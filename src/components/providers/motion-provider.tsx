"use client";

import { MotionConfig } from "framer-motion";

/**
 * Global motion policy: respects the user's prefers-reduced-motion setting
 * for every framer-motion animation in the app.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
