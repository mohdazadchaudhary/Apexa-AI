"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  Gauge,
  History,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Progress } from "@/lib/api/progress";
import { motionTokens } from "@/lib/motion/tokens";
import type { AnalysisReport } from "@/lib/report";
import { cn } from "@/lib/utils";

// The charts are the single heaviest client dependency (~500 KB). They are only
// needed once an analysis has completed, so load them then - not while the
// user is still watching the progress card.
const AnalysisReportView = dynamic(
  () => import("./analysis-report").then((module) => module.AnalysisReport),
  {
    loading: () => (
      <div
        className="h-64 animate-pulse rounded-lg border border-border bg-secondary/40"
        aria-hidden
      />
    ),
  }
);

const STAGES = [
  { label: "Reading your resume", Icon: FileText },
  { label: "Understanding your profile", Icon: Brain },
  { label: "Checking platforms", Icon: Code2 },
  { label: "Scoring your profile", Icon: Gauge },
  { label: "Finding best roles", Icon: Target },
  { label: "Writing suggestions", Icon: Sparkles },
] as const;

const POLL_MS = 2000;

interface AnalysisProgressProps {
  analysisId: string;
  initialStatus: string;
  initialProgress: Progress;
  initialReport: AnalysisReport | null;
  initialError: string | null;
}

interface StatePayload {
  status: string;
  progress: Progress;
  report: AnalysisReport | null;
  error?: { message?: string } | null;
}

export function AnalysisProgress({
  analysisId,
  initialStatus,
  initialProgress,
  initialReport,
  initialError,
}: AnalysisProgressProps) {
  const [status, setStatus] = useState(initialStatus);
  const [progress, setProgress] = useState(initialProgress);
  const [report, setReport] = useState(initialReport);
  const [error, setError] = useState(initialError);

  const finished = status === "completed" || status === "failed";

  useEffect(() => {
    if (finished) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = async () => {
      try {
        await fetch(`/api/analyses/${analysisId}/step`, { method: "POST" });
        const response = await fetch(`/api/analyses/${analysisId}`);
        if (!response.ok) {
          if (!cancelled) setError("Could not load this analysis.");
          return;
        }
        const data = (await response.json()) as StatePayload;
        if (cancelled) return;
        setStatus(data.status);
        setProgress(data.progress);
        setReport(data.report);
        setError(data.error?.message ?? null);
        if (data.status !== "completed" && data.status !== "failed") {
          timer = setTimeout(tick, POLL_MS);
        }
      } catch {
        if (!cancelled) {
          setError("Network error - retrying...");
          timer = setTimeout(tick, POLL_MS);
        }
      }
    };

    timer = setTimeout(tick, 300);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [analysisId, finished]);

  const total = progress.total || 1;
  const percent = Math.min(100, Math.round((progress.step / total) * 100));
  const activeIndex = Math.min(
    STAGES.length - 1,
    Math.floor((progress.step / total) * STAGES.length)
  );

  if (status === "completed" && report) {
    return (
      <section aria-labelledby="result-title" className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                Analysis Complete
              </Badge>
            </div>
            <h1 id="result-title" className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {report.roleTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              Deterministic profile score, skill breakdown, suggestions, and top-3 role matches.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <Link
              href={`/improve?analysisId=${analysisId}`}
              className={buttonVariants({ size: "sm" })}
            >
              <Sparkles className="h-4 w-4" aria-hidden />
              Improve with AI
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" aria-hidden />
              Export PDF
            </Button>
            <Link href="/history" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <History className="h-4 w-4" aria-hidden />
              History
            </Link>
            <Link href="/analyze" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Plus className="h-4 w-4" aria-hidden />
              New analysis
            </Link>
          </div>
        </div>

        <AnalysisReportView report={report} />
      </section>
    );
  }

  if (status === "failed") {
    return (
      <Card aria-labelledby="failed-title" className="mx-auto max-w-xl border-destructive/30">
        <CardHeader>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertCircle className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <CardTitle id="failed-title" className="text-lg">
                Analysis failed
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                We couldn&apos;t complete this resume analysis.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error ?? "Something went wrong while analysing your resume."}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/analyze" className={buttonVariants()}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              Try again
            </Link>
            <Link href="/history" className={buttonVariants({ variant: "outline" })}>
              Back to history
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card aria-labelledby="progress-title" className="mx-auto max-w-xl">
      <CardHeader className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="default">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            In progress
          </Badge>
          <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
            {percent}%
          </span>
        </div>
        <div>
          <CardTitle id="progress-title" className="text-xl">
            Analysing your resume
          </CardTitle>
          <div aria-live="polite" className="mt-1 min-h-5 text-sm text-muted-foreground">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={progress.label}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2, transition: { duration: motionTokens.duration.micro } }}
                transition={{ duration: motionTokens.duration.fast }}
              >
                {progress.label}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Analysis progress"
          className="h-2.5 w-full overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-[var(--motion-complex)] ease-[var(--motion-ease-standard)]"
            style={{ transform: `scaleX(${percent / 100})` }}
          />
        </div>

        <ol className="space-y-2.5">
          {STAGES.map((stage, index) => {
            const state =
              index < activeIndex ? "done" : index === activeIndex ? "active" : "pending";
            return (
              <li
                key={stage.label}
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors",
                  state === "done"
                    ? "border-success/30 bg-success/5 text-foreground"
                    : state === "active"
                      ? "border-primary/40 bg-accent/50 font-medium text-foreground"
                      : "border-border bg-background/50 text-muted-foreground"
                )}
              >
                <div className="flex items-center gap-3">
                  {state === "done" ? (
                    <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden />
                  ) : state === "active" ? (
                    <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" aria-hidden />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground/50 shrink-0" aria-hidden />
                  )}
                  <span>{stage.label}</span>
                </div>
                <stage.Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    state === "active" ? "text-primary" : "text-muted-foreground/60"
                  )}
                  aria-hidden
                />
                <span className="sr-only">
                  {state === "done" ? "(done)" : state === "active" ? "(in progress)" : "(pending)"}
                </span>
              </li>
            );
          })}
        </ol>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
            <span>{error}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
