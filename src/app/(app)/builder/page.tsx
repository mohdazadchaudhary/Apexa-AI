"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileSearch, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AtsResumePreview } from "@/components/resume/ats-resume-preview";
import { AtsScoreDrawer } from "@/components/resume/ats-score-drawer";
import { ResumeEditor } from "@/components/resume/resume-editor";
import { EMPTY_RESUME_DRAFT, ResumeDraftSchema, type ResumeDraft } from "@/lib/resume/schema";
import {
  ApiResumeTemplatesSchema,
  mergeResumeTemplates,
  resolveResumeTemplate,
  type ResumeTemplateDefinition,
} from "@/lib/templates/resume";

const STORAGE_KEY = "apexa.resume-builder.v2";

function BuilderWorkspace() {
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const [templates, setTemplates] = useState<ResumeTemplateDefinition[]>(mergeResumeTemplates());
  const [templateId, setTemplateId] = useState(templateParam ?? "modern");
  const [libraryUnavailable, setLibraryUnavailable] = useState(false);
  const [resume, setResume] = useState<ResumeDraft>(EMPTY_RESUME_DRAFT);
  const [jobDescription, setJobDescription] = useState("");
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  useEffect(() => {
    let active = true;
    async function loadTemplates() {
      try {
        const response = await fetch("/api/templates?kind=resume");
        if (!response.ok) throw new Error(`Template library request failed (${response.status}).`);
        const result = ApiResumeTemplatesSchema.safeParse(await response.json());
        if (!result.success) throw new Error("Template library returned an invalid response.");
        if (!active) return;
        setTemplates(mergeResumeTemplates(result.data));
      } catch (error) {
        console.error("Could not load published resume templates.", error);
        if (active) setLibraryUnavailable(true);
      }
    }
    void loadTemplates();
    return () => {
      active = false;
    };
  }, []);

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
            };
            const result = ResumeDraftSchema.safeParse(value.resume);
            if (result.success) setResume(result.data);
            if (!templateParam && typeof value.templateId === "string")
              setTemplateId(value.templateId);
            if (typeof value.jobDescription === "string") setJobDescription(value.jobDescription);
          }
        }
      } catch {
        // Ignore malformed local data and start with a clean draft.
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [templateParam]);

  useEffect(() => {
    if (!hydrated || !dirty) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ resume, templateId, jobDescription })
        );
        setDirty(false);
        setSavedAt(new Date());
      } catch {
        // Keep edits in memory; the status below explains local storage failure.
      }
    }, 450);
    return () => window.clearTimeout(timer);
  }, [dirty, hydrated, jobDescription, resume, templateId]);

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

  function updateTemplate(next: string) {
    setTemplateId(next);
    setDirty(true);
  }

  const selectedTemplate = resolveResumeTemplate(templates, templateId);

  function updateJobDescription(next: string) {
    setJobDescription(next);
    setDirty(true);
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
            className="h-8 text-xs"
            onClick={() => setInspectorOpen(true)}
          >
            <FileSearch className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Job match
          </Button>
          <Button type="button" size="sm" className="h-8 text-xs" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-3.5 w-3.5" aria-hidden />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="no-print mb-4 flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <span className="mr-1 text-xs font-medium text-muted-foreground">Template</span>
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => updateTemplate(template.id)}
            aria-pressed={template.id === selectedTemplate.id}
            className={`h-8 border px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${template.id === selectedTemplate.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-secondary"}`}
          >
            {template.name}
          </button>
        ))}
      </div>
      {libraryUnavailable && (
        <p role="status" className="no-print -mt-2 mb-4 text-xs text-muted-foreground">
          Published templates could not be loaded. Built-in templates are still available.
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)] xl:gap-7">
        <section
          className="no-print min-w-0 border border-border bg-card px-4 sm:px-5"
          aria-label="Resume editor"
        >
          <ResumeEditor value={resume} onChange={updateResume} jobDescription={jobDescription} />
        </section>
        <section className="min-w-0 lg:sticky lg:top-20" aria-label="Resume preview">
          <AtsResumePreview resume={resume} templateId={templateId} template={selectedTemplate} />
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
