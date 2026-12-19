"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  maxTilt?: number;
}

export function TiltCard({
  children,
  className,
  contentClassName,
  maxTilt = motionTokens.distance.tilt,
}: TiltCardProps) {
  const reducedMotion = useReducedMotionPreference();
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const rotateX = useSpring(
    useTransform(pointerY, [0, 1], [maxTilt, -maxTilt]),
    motionTokens.spring.gentle
  );
  const rotateY = useSpring(
    useTransform(pointerX, [0, 1], [-maxTilt, maxTilt]),
    motionTokens.spring.gentle
  );
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!reducedMotion) return;
    pointerX.set(0.5);
    pointerY.set(0.5);
    wrapperRef.current?.classList.remove("is-hover");
  }, [pointerX, pointerY, reducedMotion]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    pointerX.set(x);
    pointerY.set(y);
    event.currentTarget.style.setProperty("--glare-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--glare-y", `${y * 100}%`);
    event.currentTarget.classList.add("is-hover");
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    pointerX.set(0.5);
    pointerY.set(0.5);
    event.currentTarget.classList.remove("is-hover");
  }

  return (
    <div
      ref={wrapperRef}
      className={cn("motion-tilt", className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <motion.div
        className={cn("motion-tilt-card", contentClassName)}
        style={{ rotateX: reducedMotion ? 0 : rotateX, rotateY: reducedMotion ? 0 : rotateY }}
      >
        {children}
        <span className="motion-tilt-glare" aria-hidden="true" />
      </motion.div>
    </div>
  );
}
