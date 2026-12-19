"use client";

import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ThemeChoice = "light" | "dark" | "system";

const THEMES: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

function currentTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem("theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function ProfileSettings({
  initialName,
  email,
}: {
  initialName: string | null;
  email: string;
}) {
  const [name, setName] = useState(initialName ?? "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [theme, setTheme] = useState<ThemeChoice>(currentTheme);

  async function saveName() {
    setSaving(true);
    setStatus(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name }),
      });
      const payload = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message ?? "Could not save your name.");
      setStatus("Saved.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save your name.");
    } finally {
      setSaving(false);
    }
  }

  function applyTheme(choice: ThemeChoice) {
    setTheme(choice);
    try {
      if (choice === "system") {
        window.localStorage.removeItem("theme");
        const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", dark);
      } else {
        window.localStorage.setItem("theme", choice);
        document.documentElement.classList.toggle("dark", choice === "dark");
      }
    } catch {
      // private mode - ignore
    }
  }

  return (
    <div className="space-y-4" suppressHydrationWarning>
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <div className="flex gap-2">
          <Input
            id="fullName"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Mohd Azad Chaudhary"
            className="min-w-0 flex-1"
          />
          <Button
            type="button"
            onClick={saveName}
            disabled={saving || name.trim().length === 0}
            className="shrink-0"
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Shown on your profile. Your sign-in email stays {email}.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Theme</Label>
        <div role="radiogroup" aria-label="Theme" className="grid max-w-sm grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
          {THEMES.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              onClick={() => applyTheme(value)}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                theme === value
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>

      {status && (
        <p role="status" className="text-xs text-muted-foreground">
          {status}
        </p>
      )}
    </div>
  );
}
