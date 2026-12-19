"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  HelpCircle,
  Lightbulb,
  Loader2,
  Printer,
  RefreshCw,
  Replace,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CopyButton } from "@/components/ui/copy-button";
import { Textarea } from "@/components/ui/textarea";
import type { ImprovedResumeSections, ResumeImproveOutput } from "@/lib/improve/schema";
import { cn } from "@/lib/utils";

export interface RoleOption {
  id: string;
  title: string;
}

export interface InitialAnalysisContext {
  analysisId: string;
  fileName: string;
  targetRoleId: string;
  targetRoleTitle: string;
}

interface ImproveApiResponse {
  fileName: string;
  analysisId: string | null;
  targetRoleId: string | null;
  targetRoleTitle: string | null;
  originalText: string;
  result: ResumeImproveOutput;
  error?: { message?: string };
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const WORKFLOW_STEPS = [
  { id: 1, label: "Resume Input" },
  { id: 2, label: "AI Analysis" },
  { id: 3, label: "AI Suggestions" },
  { id: 4, label: "Improved Resume" },
] as const;

const AUDIT_STATUS_META = {
  strong: {
    label: "Strong",
    variant: "success" as const,
    Icon: CheckCircle2,
  },
  needs_improvement: {
    label: "Needs Improvement",
    variant: "warning" as const,
    Icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    variant: "destructive" as const,
    Icon: XCircle,
  },
};

const CATEGORY_LABEL: Record<string, string> = {
  bullet_points: "Bullet Points",
  summary: "Summary",
  action_verbs: "Action Verbs",
  repetition: "Repetition",
  organization: "Organization",
  ats_issues: "ATS Issues",
  missing_skills: "Missing Skills",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ResumeImprover({
  roles,
  initialAnalysis,
}: {
  roles: RoleOption[];
  initialAnalysis: InitialAnalysisContext | null;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [reusedAnalysis, setReusedAnalysis] = useState<InitialAnalysisContext | null>(
    initialAnalysis
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetRoleId, setTargetRoleId] = useState<string>(initialAnalysis?.targetRoleId ?? "");
  const [userContext, setUserContext] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [originalText, setOriginalText] = useState<string>("");
  const [result, setResult] = useState<ResumeImproveOutput | null>(null);
  const [editableResume, setEditableResume] = useState<ImprovedResumeSections | null>(null);
  const [activeTab, setActiveTab] = useState<"compare" | "edit" | "preview">("compare");

  const currentStep = result ? 4 : loading ? 2 : 1;

  function handleFilePicked(file: File | null | undefined) {
    if (!file) return;
    setError(null);
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Max file size is 5 MB.");
      return;
    }
    setSelectedFile(file);
    setReusedAnalysis(null);
  }

  function onDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      if (fileInputRef.current) {
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInputRef.current.files = dt.files;
      }
      handleFilePicked(file);
    }
  }

  function removeResumeInput() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setSelectedFile(null);
    setReusedAnalysis(null);
    setResult(null);
    setEditableResume(null);
    setOriginalText("");
    setError(null);
  }

  async function runImprovement(regenerateFromText = false) {
    setError(null);

    if (!regenerateFromText && !selectedFile && !reusedAnalysis) {
      setError("Upload a PDF or DOCX resume to continue.");
      return;
    }

    const body = new FormData();
    if (regenerateFromText && originalText) {
      body.set("resumeText", originalText);
    } else if (selectedFile) {
      body.set("resume", selectedFile);
    } else if (reusedAnalysis) {
      body.set("analysisId", reusedAnalysis.analysisId);
    }

    if (targetRoleId) body.set("targetRoleId", targetRoleId);
    if (userContext.trim()) body.set("userContext", userContext.trim());

    setLoading(true);
    try {
      const response = await fetch("/api/improve", { method: "POST", body });
      const payload = (await response.json()) as ImproveApiResponse;
      if (!response.ok || !payload.result) {
        setError(payload.error?.message ?? "Failed to analyse and improve resume. Please retry.");
        return;
      }
      setOriginalText(payload.originalText);
      setResult(payload.result);
      setEditableResume(payload.result.improvedResume);
      setActiveTab("compare");
    } catch {
      setError("Network error — please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runImprovement(false);
  }

  function updateSection<K extends keyof ImprovedResumeSections>(
    key: K,
    value: ImprovedResumeSections[K]
  ) {
    setEditableResume((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function downloadTxt() {
    if (!editableResume) return;
    const sections = [
      editableResume.headline,
      "",
      editableResume.summary ? `PROFESSIONAL SUMMARY\n${editableResume.summary}\n` : "",
      editableResume.skills ? `TECHNICAL SKILLS\n${editableResume.skills}\n` : "",
      editableResume.experience ? `WORK EXPERIENCE\n${editableResume.experience}\n` : "",
      editableResume.projects ? `PROJECTS\n${editableResume.projects}\n` : "",
      editableResume.education ? `EDUCATION\n${editableResume.education}\n` : "",
      editableResume.achievements ? `ACHIEVEMENTS\n${editableResume.achievements}\n` : "",
    ]
      .filter((line) => line !== undefined && line !== "")
      .join("\n");

    const blob = new Blob([sections], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "improved-resume.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      {/* Workflow Stepper */}
      <nav aria-label="Improvement steps" className="no-print">
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => {
            const done = currentStep > step.id;
            const active = currentStep === step.id;
            return (
              <li
                key={step.id}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors",
                  done
                    ? "border-primary/30 bg-accent/60 text-accent-foreground"
                    : active
                      ? "border-primary bg-card text-foreground shadow-xs"
                      : "border-border bg-card/60 text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px]",
                    done || active
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground"
                  )}
                >
                  {done ? <Check className="h-3 w-3" aria-hidden /> : step.id}
                </span>
                <span className="truncate">{step.label}</span>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step 1: Resume Input */}
      <Card className="no-print">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Step 1 · Resume Input</CardTitle>
              <CardDescription className="mt-1">
                Upload a PDF or DOCX resume, or continue with your previously analysed resume.
              </CardDescription>
            </div>
            <Badge variant="secondary">PDF / DOCX · Max 5 MB</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            {reusedAnalysis && !selectedFile ? (
              <div className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-accent/40 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <FileText className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {reusedAnalysis.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Reusing resume from your{" "}
                      <span className="font-medium text-foreground">
                        {reusedAnalysis.targetRoleTitle}
                      </span>{" "}
                      analysis
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Replace className="h-3.5 w-3.5" aria-hidden />
                    Replace file
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeResumeInput}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden />
                    Remove
                  </Button>
                </div>
              </div>
            ) : selectedFile ? (
              <div className="flex flex-col gap-4 rounded-xl border border-primary/30 bg-accent/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <FileText className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {selectedFile.name}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)} · Ready for AI improvement
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Replace className="h-3.5 w-3.5" aria-hidden />
                    Replace
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeResumeInput}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden />
                    Remove
                  </Button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="improve-resume-file"
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-9 text-center transition-[color,border-color,background-color,box-shadow] duration-[var(--motion-fast)]",
                  isDragging
                    ? "border-primary bg-accent/60"
                    : "border-border bg-background/60 hover:border-primary/60 hover:bg-accent/30"
                )}
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                  <Upload className="h-5 w-5" aria-hidden />
                </span>
                <p className="text-sm font-medium text-foreground">
                  Drop your resume here, or <span className="text-primary underline">browse</span>
                </p>
                <p className="text-xs text-muted-foreground">Supports PDF and DOCX up to 5 MB</p>
              </label>
            )}

            <input
              ref={fileInputRef}
              id="improve-resume-file"
              type="file"
              accept=".pdf,.docx"
              className="sr-only"
              onChange={(event) => handleFilePicked(event.target.files?.[0])}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="improve-role">Target role (optional)</Label>
                <Select
                  id="improve-role"
                  value={targetRoleId}
                  onChange={(e) => setTargetRoleId(e.target.value)}
                >
                  <option value="">General ATS & clarity optimization</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.title}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="improve-context">
                  Verified metrics or extra context (optional)
                </Label>
                <Input
                  id="improve-context"
                  placeholder="e.g. Reduced API latency by 35%, led team of 4"
                  value={userContext}
                  onChange={(e) => setUserContext(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
              <span>
                Personal contact info is redacted before AI calls. Apexa never fabricates
                experience, dates, or metrics.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>{error}</span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void runImprovement(Boolean(originalText))}
                  disabled={loading}
                  className="border-destructive/30 bg-card text-destructive hover:bg-destructive/10"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                  Retry
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    Analysing & improving resume...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden />
                    {result ? "Re-run AI Analysis" : "Analyze & Improve Resume"}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Results: Steps 2, 3, 4 */}
      {result && editableResume && (
        <div className="space-y-8">
          {/* Step 2: AI Analysis */}
          <section aria-labelledby="audit-heading" className="no-print space-y-4">
            <div className="space-y-1">
              <h2 id="audit-heading" className="text-xl font-bold tracking-tight text-foreground">
                Step 2 · AI Resume Audit
              </h2>
              <p className="text-sm text-muted-foreground">{result.overallAssessment}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {result.audit.map((item) => {
                const meta = AUDIT_STATUS_META[item.status];
                return (
                  <Card key={item.area} className="flex flex-col justify-between">
                    <CardHeader className="p-4 pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">{item.label}</span>
                        <meta.Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            item.status === "strong"
                              ? "text-success"
                              : item.status === "needs_improvement"
                                ? "text-warning"
                                : "text-destructive"
                          )}
                          aria-hidden
                        />
                      </div>
                      <div className="pt-1">
                        <Badge variant={meta.variant} className="text-[11px]">
                          {meta.label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-4 pt-1">
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {item.finding}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>

          {/* Step 3: AI Suggestions & Clarifying Questions */}
          <section aria-labelledby="suggestions-heading" className="no-print space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="suggestions-heading"
                  className="text-xl font-bold tracking-tight text-foreground"
                >
                  Step 3 · Actionable AI Suggestions
                </h2>
                <p className="text-sm text-muted-foreground">
                  Concrete improvements grounded in your actual resume content.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void runImprovement(true)}
                disabled={loading}
              >
                <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} aria-hidden />
                Regenerate suggestions
              </Button>
            </div>

            <div className="grid gap-5 lg:grid-cols-12">
              <Card className="lg:col-span-7">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lightbulb className="h-4 w-4 text-primary" aria-hidden />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.actionableSuggestions.map((tip, index) => (
                    <div
                      key={index}
                      className="rounded-xl border border-border bg-background/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="text-[11px]">
                          {CATEGORY_LABEL[tip.category] ?? tip.category}
                        </Badge>
                        <span className="text-sm font-semibold text-foreground">{tip.title}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {tip.detail}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className="space-y-5 lg:col-span-5">
                {result.missingRelevantSkills.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Missing Relevant Skills</CardTitle>
                      <CardDescription>
                        Only add skills below if you genuinely have experience with them.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1.5">
                        {result.missingRelevantSkills.map((skill) => (
                          <Badge key={skill} variant="warning">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {result.clarifyingQuestions.length > 0 && (
                  <Card className="border-primary/25 bg-accent/25">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <HelpCircle className="h-4 w-4 text-primary" aria-hidden />
                        Details needed (no fabrication)
                      </CardTitle>
                      <CardDescription>
                        Answer any of these below and regenerate to include your real metrics.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <ul className="space-y-2 text-xs text-foreground">
                        {result.clarifyingQuestions.map((question, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-mono font-bold text-primary">{idx + 1}.</span>
                            <span>{question}</span>
                          </li>
                        ))}
                      </ul>
                      <Textarea
                        rows={3}
                        placeholder="Add your real numbers, scope, or answers here..."
                        value={userContext}
                        onChange={(e) => setUserContext(e.target.value)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => void runImprovement(true)}
                        disabled={loading}
                      >
                        <RefreshCw
                          className={cn("h-3.5 w-3.5", loading && "animate-spin")}
                          aria-hidden
                        />
                        Regenerate with my answers
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </section>

          {/* Step 4: Improved Resume (Compare, Edit, Export PDF) */}
          <section aria-labelledby="improved-heading" className="space-y-4">
            <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="improved-heading"
                  className="text-xl font-bold tracking-tight text-foreground"
                >
                  Step 4 · Improved Resume & Comparison
                </h2>
                <p className="text-sm text-muted-foreground">
                  Compare original vs improved sections, edit any field, and export as PDF.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" onClick={downloadTxt}>
                  <Download className="h-4 w-4" aria-hidden />
                  Download .txt
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setActiveTab("preview");
                    setTimeout(() => window.print(), 100);
                  }}
                >
                  <Printer className="h-4 w-4" aria-hidden />
                  Download Improved PDF
                </Button>
              </div>
            </div>

            {/* Tabs */}
            <div className="no-print flex flex-wrap gap-2 border-b border-border pb-3">
              {[
                { id: "compare" as const, label: "Original vs Improved", Icon: Sparkles },
                { id: "edit" as const, label: "Edit Improved Resume", Icon: Edit3 },
                { id: "preview" as const, label: "Print / PDF Preview", Icon: FileText },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer",
                    activeTab === tab.id
                      ? "relative z-0 text-primary-foreground"
                      : "relative z-0 bg-card text-muted-foreground border border-border hover:text-foreground"
                  )}
                >
                  {activeTab === tab.id && (
                    <motion.span
                      layoutId="improver-tab-indicator"
                      className="absolute inset-0 z-0 rounded-lg bg-primary shadow-xs"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      aria-hidden
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-2">
                  <tab.Icon className="h-4 w-4" aria-hidden />
                  {tab.label}
                  </span>
                </button>
              ))}
            </div>

            {/* Tab 1: Original vs Improved Comparison */}
            {activeTab === "compare" && (
              <div className="no-print space-y-4">
                {result.sectionComparisons.map((item, idx) => (
                  <Card key={idx}>
                    <CardHeader className="pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <CardTitle className="text-base">{item.section}</CardTitle>
                        <Badge variant="default">Improved</Badge>
                      </div>
                      <CardDescription>{item.rationale}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-border bg-secondary/40 p-4">
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Original
                          </p>
                          <p className="whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                            {item.original || "Not present"}
                          </p>
                        </div>
                        <div className="rounded-xl border border-primary/30 bg-accent/25 p-4">
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-accent-foreground">
                            Improved
                          </p>
                          <p className="whitespace-pre-line text-xs font-medium leading-relaxed text-foreground">
                            {item.improved}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Tab 2: Editable Improved Resume */}
            {activeTab === "edit" && (
              <Card className="no-print">
                <CardHeader>
                  <CardTitle>Edit Improved Resume Content</CardTitle>
                  <CardDescription>
                    Replace any bracketed placeholders (like [add metric]) with your real figures
                    before downloading.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-headline">Headline</Label>
                    <Input
                      id="edit-headline"
                      value={editableResume.headline}
                      onChange={(e) => updateSection("headline", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-summary">Professional Summary</Label>
                    <Textarea
                      id="edit-summary"
                      rows={3}
                      value={editableResume.summary}
                      onChange={(e) => updateSection("summary", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-skills">Technical Skills</Label>
                    <Textarea
                      id="edit-skills"
                      rows={2}
                      value={editableResume.skills}
                      onChange={(e) => updateSection("skills", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-experience">Work Experience</Label>
                    <Textarea
                      id="edit-experience"
                      rows={6}
                      value={editableResume.experience}
                      onChange={(e) => updateSection("experience", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-projects">Projects</Label>
                    <Textarea
                      id="edit-projects"
                      rows={4}
                      value={editableResume.projects}
                      onChange={(e) => updateSection("projects", e.target.value)}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-education">Education</Label>
                      <Textarea
                        id="edit-education"
                        rows={3}
                        value={editableResume.education}
                        onChange={(e) => updateSection("education", e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="edit-achievements">Achievements</Label>
                      <Textarea
                        id="edit-achievements"
                        rows={3}
                        value={editableResume.achievements}
                        onChange={(e) => updateSection("achievements", e.target.value)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Printable Resume Sheet (shown in preview tab AND always during print) */}
            <div
              className={cn(
                activeTab === "preview" ? "block" : "hidden print:block",
                "rounded-2xl border border-border bg-white p-7 shadow-sm sm:p-10 print:border-0 print:p-0 print:shadow-none"
              )}
            >
              {editableResume.headline && (
                <header className="border-b-2 border-primary pb-4">
                  <h3 className="text-xl font-bold tracking-tight text-slate-900">
                    {editableResume.headline}
                  </h3>
                </header>
              )}

              <div className="mt-5 space-y-5 text-sm text-slate-800">
                {editableResume.summary && (
                  <section>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                        Professional Summary
                      </h4>
                      <CopyButton value={editableResume.summary} label="Copy summary" />
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.summary}
                    </p>
                  </section>
                )}

                {editableResume.skills && (
                  <section>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                        Technical Skills
                      </h4>
                      <CopyButton value={editableResume.skills} label="Copy skills" />
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.skills}
                    </p>
                  </section>
                )}

                {editableResume.experience && (
                  <section>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                        Work Experience
                      </h4>
                      <CopyButton value={editableResume.experience} label="Copy experience" />
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.experience}
                    </p>
                  </section>
                )}

                {editableResume.projects && (
                  <section>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                      Projects
                    </h4>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.projects}
                    </p>
                  </section>
                )}

                {editableResume.education && (
                  <section>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                      Education
                    </h4>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.education}
                    </p>
                  </section>
                )}

                {editableResume.achievements && (
                  <section>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary">
                      Achievements
                    </h4>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                      {editableResume.achievements}
                    </p>
                  </section>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
