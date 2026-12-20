"use client";

import { Suspense, useCallback, useDeferredValue, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Download, FileSearch, FileText, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  AtsResumePreview,
  DEFAULT_RESUME_STYLE,
  type PaperSize,
  type ResumeStyle,
} from "@/components/resume/ats-resume-preview";

// The inspector is only needed when opened, so it is split out of the initial bundle.
const AtsScoreDrawer = dynamic(
  () => import("@/components/resume/ats-score-drawer").then((module) => module.AtsScoreDrawer),
  { ssr: false }
);
import { ResumeEditor } from "@/components/resume/resume-editor";
import { config } from "@/lib/config";
import { downloadBlob, resumeFileName } from "@/lib/resume/download";
import { exportResumeDocx } from "@/lib/resume/export-docx";
import { exportResumePdf } from "@/lib/resume/export-pdf";
import { weakestBullets, scoreResumeDraft } from "@/lib/resume/analyse";
import { EMPTY_RESUME_DRAFT, ResumeDraftSchema, type ResumeDraft } from "@/lib/resume/schema";
import { DEFAULT_TEMPLATE_ID, RESUME_TEMPLATES, suggestTemplate } from "@/lib/resume/templates";
import type { Scores } from "@/lib/score";

const STORAGE_KEY = "apexa.resume-builder.v2";
type TemplateId = string;

function BuilderWorkspace() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const initialTemplate: TemplateId = RESUME_TEMPLATES.some((item) => item.id === templateParam)
    ? (templateParam as TemplateId)
    : DEFAULT_TEMPLATE_ID;
  const [resume, setResume] = useState<ResumeDraft>(EMPTY_RESUME_DRAFT);
  const [templateId, setTemplateId] = useState<TemplateId>(initialTemplate);
  const [jobDescription, setJobDescription] = useState("");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [resumeStyle, setResumeStyle] = useState<ResumeStyle>(DEFAULT_RESUME_STYLE);
  const [paperSize, setPaperSize] = useState<PaperSize>("A4");
  const [exporting, setExporting] = useState<"pdf" | "docx" | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [targetRoleId, setTargetRoleId] = useState(config.roles[0]?.id ?? "");
  const [mobileView, setMobileView] = useState<"edit" | "preview">("edit");
  const [scores, setScores] = useState<Scores | null>(null);
  const [aiBusy, setAiBusy] = useState<"improve" | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);

  const targetRole = config.roles.find((role) => role.id === targetRoleId) ?? config.roles[0]!;
  const suggestedTemplate = suggestTemplate(resume);
  // Typing updates the editor immediately; the heavy preview renders at lower priority.
  const deferredResume = useDeferredValue(resume);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (typeof parsed === "object" && parsed !== null && "resume" in parsed) {
            const value = parsed as {
              resume?: unknown;
              templateId?: unknown;
              jobDescription?: unknown;
              style?: unknown;
            };
            const result = ResumeDraftSchema.safeParse(value.resume);
            if (result.success) setResume(result.data);
            if (RESUME_TEMPLATES.some((template) => template.id === value.templateId))
              setTemplateId(value.templateId as TemplateId);
            if (typeof value.jobDescription === "string") setJobDescription(value.jobDescription);
            if (value.style && typeof value.style === "object") {
              setResumeStyle({ ...DEFAULT_RESUME_STYLE, ...(value.style as Partial<ResumeStyle>) });
            }
          }
        }
      } catch {
        // Ignore malformed local data and start with a clean draft.
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated || !dirty) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ resume, templateId, jobDescription, style: resumeStyle })
        );
        setDirty(false);
        setSavedAt(new Date());
      } catch {
        // Keep edits in memory; the status below explains local storage failure.
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [dirty, hydrated, jobDescription, resume, resumeStyle, templateId]);

  useEffect(() => {
    if (!dirty) return;
    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [dirty]);

  const updateResume = useCallback((next: ResumeDraft) => {
    setResume(next);
    setDirty(true);
  }, []);

  function updateTemplate(next: TemplateId) {
    setTemplateId(next);
    setDirty(true);
  }

  function updateStyle(patch: Partial<ResumeStyle>) {
    setResumeStyle((prev) => ({ ...prev, ...patch }));
    setDirty(true);
  }

  function updateJobDescription(next: string) {
    setJobDescription(next);
    setDirty(true);
  }

  async function download(format: "pdf" | "docx") {
    setExporting(format);
    setExportError(null);
    try {
      const options = { ...resumeStyle, templateId, paperSize };
      const blob =
        format === "pdf"
          ? new Blob([await exportResumePdf(resume, options)], { type: "application/pdf" })
          : await exportResumeDocx(resume, options);
      downloadBlob(blob, resumeFileName(resume, format));
    } catch {
      setExportError(`Could not create the ${format === "pdf" ? "PDF" : "Word"} file. Try again.`);
    } finally {
      setExporting(null);
    }
  }

  /** "Submit" the draft to the same deterministic scoring engine the analysis uses. */
  function submitForScore() {
    setScores(scoreResumeDraft(resume, targetRole));
    setAiNote(null);
  }

  /** Score first, then spend the AI budget on the weakest bullets only. */
  async function improveWithAi() {
    setAiBusy("improve");
    setAiNote(null);
    try {
      setScores(scoreResumeDraft(resume, targetRole));
      const picks = weakestBullets(resume, targetRole, 2);
      if (!picks.length) {
        setAiNote("Add an experience bullet first - there is nothing to improve yet.");
        return;
      }
      let next = resume;
      const notes: string[] = [];
      for (const pick of picks) {
        const response = await fetch("/api/resume/refine-bullet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resume: next,
            experienceIndex: pick.experienceIndex,
            bulletIndex: pick.bulletIndex,
            jobDescription,
          }),
        });
        if (!response.ok) {
          notes.push("The AI could not refine a bullet this time.");
          break;
        }
        const data = (await response.json()) as {
          improved: string;
          rationale: string;
          needsMetric: boolean;
        };
        next = {
          ...next,
          experience: next.experience.map((entry, index) =>
            index === pick.experienceIndex
              ? {
                  ...entry,
                  bullets: entry.bullets.map((bullet, bulletIndex) =>
                    bulletIndex === pick.bulletIndex ? data.improved : bullet
                  ),
                }
              : entry
          ),
        };
        notes.push(data.needsMetric ? `${data.rationale} (add a real metric)` : data.rationale);
      }
      updateResume(next);
      setScores(scoreResumeDraft(next, targetRole));
      setAiNote(notes.join(" ") || "Done.");
    } catch {
      setAiNote("Something went wrong while improving. Try again.");
    } finally {
      setAiBusy(null);
    }
  }

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            Candidate workspace
          </p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">Resume builder</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Edit structured sections and check them against a target job description.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            role="status"
            className="mr-1 font-mono text-[11px] tabular-nums text-muted-foreground"
          >
            {!hydrated
              ? "Loading draft…"
              : dirty
                ? "Unsaved changes"
                : savedAt
                  ? `Saved locally · ${savedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                  : "Saved in this browser"}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setInspectorOpen(true)}
          >
            <FileSearch className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Job match
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void download("pdf")}
            disabled={exporting !== null}
          >
            <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {exporting === "pdf" ? "Creating PDF..." : "Download PDF"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void download("docx")}
            disabled={exporting !== null}
          >
            <FileText className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            {exporting === "docx" ? "Creating Word..." : "Download Word"}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Print
          </Button>
        </div>
      </div>
      {exportError && (
        <p role="alert" className="mb-3 border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
          {exportError}
        </p>
      )}

      <div className="no-print mb-4 flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Template</span>
        {RESUME_TEMPLATES.map((template) => (
          <Button
            key={template.id}
            type="button"
            size="sm"
            variant={template.id === templateId ? "default" : "outline"}
            aria-pressed={template.id === templateId}
            title={template.description}
            onClick={() => updateTemplate(template.id)}
          >
            {template.name}
          </Button>
        ))}
        {suggestedTemplate.id !== templateId && (
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            Suggested:
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => updateTemplate(suggestedTemplate.id)}
            >
              {suggestedTemplate.name}
            </Button>
          </span>
        )}
      </div>

      <div className="no-print mb-4 flex flex-wrap items-end gap-3 border-b border-border pb-3 text-xs">
        <label className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">Font</span>
          <Select
            className="h-8 w-24 text-xs"
            value={resumeStyle.fontFamily}
            onChange={(event) =>
              updateStyle({ fontFamily: event.target.value as ResumeStyle["fontFamily"] })
            }
            aria-label="Resume font family"
          >
            <option value="sans">Sans</option>
            <option value="serif">Serif</option>
          </Select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">Size (pt)</span>
          <Input
            type="number"
            min={8}
            max={12}
            step={0.5}
            className="h-8 w-16"
            value={resumeStyle.fontSizePt}
            onChange={(event) => updateStyle({ fontSizePt: Number(event.target.value) || 10 })}
            aria-label="Resume font size in points"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">Margin (mm)</span>
          <Input
            type="number"
            min={6}
            max={22}
            className="h-8 w-16"
            value={resumeStyle.marginMm}
            onChange={(event) => updateStyle({ marginMm: Number(event.target.value) || 14 })}
            aria-label="Resume margin in millimetres"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">Accent</span>
          <input
            type="color"
            className="h-8 w-10 cursor-pointer rounded border border-input bg-card"
            value={resumeStyle.accentColor}
            onChange={(event) => updateStyle({ accentColor: event.target.value })}
            aria-label="Resume accent colour"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-muted-foreground">Zoom</span>
          <Select
            className="h-8 w-20 text-xs"
            value={String(resumeStyle.zoom)}
            onChange={(event) => updateStyle({ zoom: Number(event.target.value) })}
            aria-label="Preview zoom"
          >
            <option value="0.75">75%</option>
            <option value="1">100%</option>
            <option value="1.25">125%</option>
          </Select>
        </label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 text-xs"
          onClick={() => updateStyle(DEFAULT_RESUME_STYLE)}
        >
          Reset design
        </Button>
      </div>

      <div className="no-print mb-4 border border-border bg-card p-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Target role</span>
            <Select
              className="h-8 w-56 text-xs"
              value={targetRoleId}
              onChange={(event) => setTargetRoleId(event.target.value)}
              aria-label="Target role for scoring"
            >
              {config.roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title}
                </option>
              ))}
            </Select>
          </label>
          <Button type="button" size="sm" onClick={submitForScore}>
            Submit &amp; score
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void improveWithAi()}
            disabled={aiBusy !== null}
          >
            {aiBusy === "improve" ? "Improving..." : "Improve with AI"}
          </Button>
          {aiNote && (
            <p role="status" className="text-xs text-muted-foreground">
              {aiNote}
            </p>
          )}
        </div>
        {scores && (
          <div className="mt-3 border-t border-border pt-2 text-xs">
            <p>
              <span className="font-mono text-lg font-semibold tabular-nums">
                {scores.profileFit}
              </span>
              <span className="ml-1 text-muted-foreground">
                / 100 profile fit for {targetRole.title}
              </span>
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-muted-foreground">
              skills {scores.components.skills} · projects {scores.components.projects} ·
              experience {scores.components.experience} · keywords {scores.components.keywords} ·
              college {scores.components.college}
              {scores.components.platform !== null
                ? ` · platform ${scores.components.platform}`
                : ""}
            </p>
            {scores.missingMustSkills.length > 0 && (
              <p className="mt-1 text-muted-foreground">
                Missing must-have skills: {scores.missingMustSkills.join(", ")}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mb-3 flex gap-1 rounded-lg bg-secondary p-1 lg:hidden" role="tablist" aria-label="Builder view">
        {(["edit", "preview"] as const).map((view) => (
          <button
            key={view}
            type="button"
            role="tab"
            aria-selected={mobileView === view}
            onClick={() => setMobileView(view)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              mobileView === view
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {view === "edit" ? "Edit" : "Preview"}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)] xl:gap-7">
        <section
          className={`no-print min-w-0 border border-border bg-card px-4 sm:px-5 ${mobileView === "edit" ? "block" : "hidden"} lg:block`}
          aria-label="Resume editor"
        >
          <ResumeEditor value={resume} onChange={updateResume} jobDescription={jobDescription} />
        </section>
        <section
          className={`min-w-0 lg:sticky lg:top-20 lg:block ${mobileView === "preview" ? "block" : "hidden"}`}
          aria-label="Resume preview"
        >
          <AtsResumePreview
            resume={deferredResume}
            templateId={templateId}
            style={resumeStyle}
            paperSize={paperSize}
            onPaperSizeChange={setPaperSize}
          />
        </section>
      </div>

      <AtsScoreDrawer
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        resume={resume}
        jobDescription={jobDescription}
        onJobDescriptionChange={updateJobDescription}
      />
    </main>
  );
}

export default function ResumeBuilderPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-screen-xl p-6">
          <div className="h-[70vh] animate-pulse border border-border bg-secondary/40" />
        </main>
      }
    >
      <BuilderWorkspace />
    </Suspense>
  );
}
