"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { motionTransitions } from "@/lib/motion/transitions";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Accessible modal dialog with Escape key & backdrop dismissal.
 */
export function Dialog({ open, onClose, title, description, children, className }: DialogProps) {
  const titleId = React.useId();
  const reducedMotion = useReducedMotionPreference();

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: motionTransitions.exit }}
          transition={motionTransitions.enter}
        >
          <div className="fixed inset-0 bg-foreground/40" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={
              reducedMotion
                ? false
                : { opacity: 0, scale: motionTokens.scale.dialog, y: motionTokens.distance.small }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: motionTokens.scale.dialog,
              y: 4,
              transition: motionTransitions.exit,
            }}
            transition={motionTokens.spring.responsive}
            className={cn(
              "relative z-10 w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-[var(--surface-shadow)]",
              className
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id={titleId} className="text-lg font-semibold text-foreground">
                  {title}
                </h2>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="mt-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
