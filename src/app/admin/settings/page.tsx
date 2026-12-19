"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Setting {
  key: string;
  value: unknown;
  updated_at: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  async function load() {
    try {
      const response = await fetch("/api/admin/settings");
      const payload = (await response.json()) as Setting[] | { error?: { message?: string } };
      if (!response.ok) throw new Error((payload as { error?: { message?: string } }).error?.message ?? "Failed to load settings");
      setSettings(payload as Setting[]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings");
    }
  }

  useEffect(() => {
    // Initial fetch; setState runs after the await, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  async function save(key: string, rawValue: string) {
    let value: unknown;
    try {
      value = JSON.parse(rawValue);
    } catch {
      value = rawValue;
    }
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
    });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: { message?: string } };
      setError(payload.error?.message ?? "Failed to save");
      return;
    }
    await load();
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>
      )}

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold">Application settings</h2>
        {settings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No settings stored yet.</p>
        ) : (
          <ul className="space-y-2">
            {settings.map((setting) => (
              <li key={setting.key} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                <span className="font-medium">{setting.key}</span>
                <code className="max-w-[50%] truncate text-xs text-muted-foreground">{JSON.stringify(setting.value)}</code>
                <span className="text-xs text-muted-foreground">{new Date(setting.updated_at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold">Add / update a setting</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="s-key">Key</Label>
            <Input id="s-key" value={newKey} onChange={(e) => setNewKey(e.target.value)} placeholder="e.g. maintenance_notice" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-value">Value (JSON or text)</Label>
            <Input id="s-value" value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder='e.g. "Read-only mode on Saturday"' />
          </div>
          <Button onClick={() => newKey.trim() && save(newKey.trim(), newValue)} disabled={!newKey.trim()}>
            Save
          </Button>
        </div>
      </section>

      <section className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <h2 className="mb-2 text-sm font-semibold text-foreground">Notes</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Admin access comes from the <code>profiles.role = &apos;admin&apos;</code> column or the <code>ADMIN_EMAILS</code> env variable.</li>
          <li>If this page shows a missing-tables error, run <code>supabase/migrations/0001_platform_tables.sql</code> in the Supabase SQL Editor.</li>
        </ul>
      </section>
    </div>
  );
}
