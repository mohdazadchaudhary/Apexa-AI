"use client";

import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Stateless theme toggle: the icon is chosen by the `dark` class in CSS, so
 * there is no effect, no hydration mismatch and no flash.
 */
export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");
    root.classList.toggle("dark", !isDark);
    root.classList.toggle("light", isDark);
    try {
      localStorage.setItem("theme", isDark ? "light" : "dark");
    } catch {
      // private mode - ignore
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
    >
      <span className="theme-toggle-icons relative flex h-4 w-4" aria-hidden="true">
        <Moon className="theme-icon theme-icon-moon absolute inset-0 h-4 w-4" />
        <Sun className="theme-icon theme-icon-sun absolute inset-0 h-4 w-4" />
      </span>
    </Button>
  );
}
