"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { revealVariants, staggerItemVariants, staggerVariants } from "@/lib/motion/variants";
import { cn } from "@/lib/utils";

export interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const reducedMotion = useReducedMotionPreference();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.14 }}
      variants={{
        ...revealVariants,
        visible: {
          ...revealVariants.visible,
          transition: { duration: motionTokens.duration.standard, delay },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
}

export function StaggerGroup({ children, className }: StaggerGroupProps) {
  const reducedMotion = useReducedMotionPreference();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={staggerVariants}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div className={cn(className)} variants={staggerItemVariants}>
      {children}
    </motion.div>
  );
}
