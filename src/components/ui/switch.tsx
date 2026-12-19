"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface SwitchProps {
  id: string;
  name?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label: string;
  className?: string;
}

/**
 * Accessible toggle switch backed by a real checkbox input so FormData works seamlessly.
 */
export function Switch({
  id,
  name,
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  className,
}: SwitchProps) {
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked);
  const isControlled = checked !== undefined;
  const current = isControlled ? checked : internalChecked;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.checked;
    if (!isControlled) setInternalChecked(next);
    onCheckedChange?.(next);
  };

  return (
    <label
      htmlFor={id}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 select-none text-xs font-medium text-muted-foreground hover:text-foreground transition-colors",
        className
      )}
    >
      <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={current}
          onChange={handleChange}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "h-5 w-9 rounded-full border transition-colors duration-[var(--motion-fast)]",
            current
              ? "border-primary bg-primary"
              : "border-input bg-secondary"
          )}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-0.5 h-4 w-4 rounded-full border border-border bg-card shadow-xs transition-transform duration-[var(--motion-fast)]",
            current ? "translate-x-4" : "translate-x-0"
          )}
        />
      </span>
      <span>{label}</span>
    </label>
  );
}
