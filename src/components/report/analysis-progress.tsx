"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Printer } from "lucide-react";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Brain,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  Gauge,
  Loader2,
  Sparkles,
  Target,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import type { Progress } from "@/lib/api/progress";
import type { AnalysisReport } from "@/lib/report";

import { AnalysisReport as AnalysisReportView } from "./analysis-report";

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
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        aria-labelledby="result-title"
        className="space-y-6"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <h1 id="result-title" className="text-2xl font-semibold tracking-tight">
              Your report is ready
            </h1>
            <p className="text-muted-foreground text-sm">Profile fit for {report.roleTitle}</p>
          </div>
          <div className="flex gap-2 no-print">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="flex items-center gap-2"
            >
              <Printer className="h-4 w-4" aria-hidden />
              Download PDF
            </Button>
            <Link href="/analyze" className={buttonVariants({ variant: "outline", size: "sm" })}>
              New analysis
            </Link>
          </div>
        </div>
        <AnalysisReportView report={report} />
      </motion.section>
    );
  }

  if (status === "failed") {
    return (
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        aria-labelledby="failed-title"
        className="space-y-4"
      >
        <h1 id="failed-title" className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <AlertCircle className="h-6 w-6 text-red-600" aria-hidden />
          Analysis failed
        </h1>
        <p className="text-sm" role="alert">
          {error ?? "Something went wrong while analysing your resume."}
        </p>
        <Link href="/analyze" className={buttonVariants()}>
          Try again
        </Link>
      </motion.section>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      aria-labelledby="progress-title"
      className="space-y-6"
    >
      <div className="space-y-1">
        <h1 id="progress-title" className="text-2xl font-semibold tracking-tight">
          Analysing your resume
        </h1>
        <p aria-live="polite" className="text-muted-foreground flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          {progress.label}
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Analysis progress"
        className="relative h-3 w-full overflow-hidden rounded-full bg-muted"
      >
        <motion.div
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-gradient-to-r from-primary to-amber-500 h-full transition-all"
        />
      </div>

      <ol className="space-y-3">
        {STAGES.map((stage, index) => {
          const state = index < activeIndex ? "done" : index === activeIndex ? "active" : "pending";
          return (
            <motion.li
              key={stage.label}
              initial={{ opacity: 0.4, x: -10 }}
              animate={{ opacity: state === "pending" ? 0.5 : 1, x: 0 }}
              className="flex items-center gap-3 text-sm"
            >
              {state === "done" ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" aria-hidden />
              ) : state === "active" ? (
                <Loader2 className="text-foreground h-5 w-5 animate-spin" aria-hidden />
              ) : (
                <Circle className="text-muted-foreground h-5 w-5" aria-hidden />
              )}
              <span className={state === "pending" ? "text-muted-foreground" : ""}>
                {stage.label}
              </span>
              <span className="sr-only">
                {state === "done" ? "(done)" : state === "active" ? "(in progress)" : "(pending)"}
              </span>
            </motion.li>
          );
        })}
      </ol>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          role="alert"
          className="text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}
    </motion.section>
  );
}
