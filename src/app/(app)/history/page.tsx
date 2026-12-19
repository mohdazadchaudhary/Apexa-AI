"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";

interface AnalysisSummary {
  id: string;
  roleId: string;
  roleTitle: string;
  status: string;
  profileFit: number | null;
  createdAt: string;
}

function StatusBadge({ status }: { status: string }) {
  if (status === "completed") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="h-3 w-3" aria-hidden />
        Completed
      </Badge>
    );
  }
  if (status === "failed") {
    return (
      <Badge variant="destructive">
        <XCircle className="h-3 w-3" aria-hidden />
        Failed
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <Clock className="h-3 w-3" aria-hidden />
      {status}
    </Badge>
  );
}

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AnalysisSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAnalyses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/analyses");
      if (!response.ok) throw new Error("Failed to load analyses.");
      const data = (await response.json()) as AnalysisSummary[];
      setAnalyses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analyses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/analyses")
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load analyses.");
        return (await response.json()) as AnalysisSummary[];
      })
      .then((data) => {
        if (!cancelled) setAnalyses(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load analyses.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/analyses/${deleteTarget.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete analysis.");
      setAnalyses((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete analysis.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Analysis History
          </h1>
          <p className="text-sm text-muted-foreground">
            Review past resume evaluations, scores, and exported reports.
          </p>
        </div>
        <Link href="/analyze" className={buttonVariants()}>
          <Plus className="h-4 w-4" aria-hidden />
          New analysis
        </Link>
      </div>

      {loading ? (
        <Card>
          <CardContent className="space-y-3 p-6">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-xl bg-secondary/70"
              />
            ))}
          </CardContent>
        </Card>
      ) : error ? (
        <Card className="border-destructive/30">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5" aria-hidden />
            </span>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-foreground">Could not load history</h2>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button variant="outline" onClick={() => void loadAnalyses()}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : analyses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
              <FileText className="h-6 w-6" aria-hidden />
            </span>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">No analyses yet</h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                Upload your first resume to get an explainable score, keyword gaps, and top-3 role
                matches.
              </p>
            </div>
            <Link href="/analyze" className={buttonVariants()}>
              <Plus className="h-4 w-4" aria-hidden />
              Start analyzing
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="space-y-3 sm:hidden">
            {analyses.map((analysis) => (
              <Card key={analysis.id}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{analysis.roleTitle}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(analysis.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <StatusBadge status={analysis.status} />
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="font-mono text-sm font-bold text-foreground">
                      {analysis.profileFit !== null ? `${analysis.profileFit}/100` : "—"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/analyses/${analysis.id}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteTarget(analysis)}
                        aria-label={`Delete analysis for ${analysis.roleTitle}`}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" aria-hidden />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop / Tablet table */}
          <Card className="hidden sm:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/50 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-5 py-3.5">Target Role</th>
                    <th className="px-5 py-3.5">Profile Fit</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analyses.map((analysis) => (
                    <tr
                      key={analysis.id}
                      className="transition-colors hover:bg-secondary/30"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                            <FileText className="h-4 w-4" aria-hidden />
                          </span>
                          <div>
                            <Link
                              href={`/analyses/${analysis.id}`}
                              className="font-semibold text-foreground hover:text-primary transition-colors"
                            >
                              {analysis.roleTitle}
                            </Link>
                            <p className="font-mono text-xs text-muted-foreground">
                              {analysis.roleId}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {analysis.profileFit !== null ? (
                          <span className="font-mono text-sm font-bold tabular-nums text-foreground">
                            {analysis.profileFit}
                            <span className="font-normal text-muted-foreground">/100</span>
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={analysis.status} />
                      </td>
                      <td className="px-5 py-4 text-sm text-muted-foreground">
                        {new Date(analysis.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/analyses/${analysis.id}`}
                            className={buttonVariants({ variant: "outline", size: "sm" })}
                          >
                            View report
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </Link>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(analysis)}
                            aria-label={`Delete analysis for ${analysis.roleTitle}`}
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" aria-hidden />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete analysis?"
        description={
          deleteTarget
            ? `This will permanently delete your ${deleteTarget.roleTitle} analysis and its uploaded resume file.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => void confirmDelete()}
            disabled={deleting}
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            Delete permanently
          </Button>
        </div>
      </Dialog>
    </main>
  );
}
