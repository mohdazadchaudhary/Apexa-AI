"use client";

import { useEffect, useState } from "react";
import { Activity, FileText, Sparkles, Users } from "lucide-react";

interface Analytics {
  users: number;
  analyses: number;
  improvements: number;
  resumeTemplates: number;
  coverTemplates: number;
  usage: { id: string; model_used: string; tokens_used: number; created_at: string }[];
  activity: { id: string; action: string; created_at: string }[];
}

interface ApiError {
  error?: { message?: string };
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/analytics")
      .then(async (response) => {
        const payload = (await response.json()) as Analytics & ApiError;
        if (!response.ok) throw new Error(payload.error?.message ?? "Failed to load analytics");
        if (!cancelled) setData(payload);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load analytics");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm">
        <p className="font-medium text-destructive">Could not load the dashboard</p>
        <p className="mt-1 text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
        <h1 className="text-xl font-semibold tracking-tight">Overview</h1>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl border border-border bg-secondary/60"
            />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-xl border border-border bg-secondary/60" />
      </div>
    );
  }

  const cards = [
    { label: "Registered users", value: data.users, Icon: Users },
    { label: "Resume analyses", value: data.analyses, Icon: FileText },
    { label: "AI improvements", value: data.improvements, Icon: Sparkles },
    { label: "Templates (resume + cover)", value: data.resumeTemplates + data.coverTemplates, Icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight">Overview</h1>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Icon className="h-4 w-4" aria-hidden />
              <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
            </div>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold">Recent AI usage</h2>
        {data.usage.length === 0 ? (
          <p className="text-sm text-muted-foreground">No AI usage recorded yet.</p>
        ) : (
          <ul className="space-y-1.5 text-sm">
            {data.usage.slice(0, 10).map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 text-muted-foreground">
                <span>{row.model_used}</span>
                <span className="tabular-nums">{row.tokens_used} tokens</span>
                <span>{new Date(row.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold">Recent activity</h2>
        {data.activity.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
        ) : (
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            {data.activity.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2">
                <span>{row.action}</span>
                <span>{new Date(row.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
