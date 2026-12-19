"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Download, FileText, Palette, Printer, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TEMPLATES = [
  {
    id: "modern",
    name: "Modern Professional",
    preview: "Clean typography with warm accent headers",
    accentClass: "border-l-4 border-l-primary",
    headingClass: "text-primary",
  },
  {
    id: "minimal",
    name: "Minimalist",
    preview: "Monochrome, distraction-free ATS layout",
    accentClass: "border-t-4 border-t-stone-900",
    headingClass: "text-stone-900",
  },
  {
    id: "creative",
    name: "Creative Designer",
    preview: "Expressive header treatment for product & UI roles",
    accentClass: "border-l-4 border-l-violet-600",
    headingClass: "text-violet-700",
  },
  {
    id: "tech",
    name: "Tech Stack",
    preview: "Skills-first structure for engineering roles",
    accentClass: "border-l-4 border-l-sky-600",
    headingClass: "text-sky-700",
  },
] as const;

type TemplateId = (typeof TEMPLATES)[number]["id"];

interface ResumeDraft {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
  skills: string;
  experience: string;
  projects: string;
  education: string;
}

const INITIAL_DRAFT: ResumeDraft = {
  fullName: "",
  email: "",
  phone: "",
  linkedin: "",
  github: "",
  summary: "",
  skills: "",
  experience: "",
  projects: "",
  education: "",
};

function BuilderWorkspace() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("template");
  const initialTemplate: TemplateId =
    initialParam && TEMPLATES.some((item) => item.id === initialParam)
      ? (initialParam as TemplateId)
      : "modern";
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(initialTemplate);
  const [draft, setDraft] = useState<ResumeDraft>(INITIAL_DRAFT);

  const activeTemplate =
    TEMPLATES.find((item) => item.id === selectedTemplate) ?? TEMPLATES[0];

  function updateField<K extends keyof ResumeDraft>(key: K, value: ResumeDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function downloadTextResume() {
    const lines = [
      draft.fullName || "Your Name",
      [draft.email, draft.phone, draft.linkedin, draft.github].filter(Boolean).join(" | "),
      "",
      draft.summary ? `SUMMARY\n${draft.summary}\n` : "",
      draft.skills ? `SKILLS\n${draft.skills}\n` : "",
      draft.experience ? `EXPERIENCE\n${draft.experience}\n` : "",
      draft.projects ? `PROJECTS\n${draft.projects}\n` : "",
      draft.education ? `EDUCATION\n${draft.education}\n` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(draft.fullName || "resume").toLowerCase().replace(/\s+/g, "-")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8 sm:px-6 sm:py-10">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <Badge variant="default">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            ATS-Friendly Builder
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Resume Builder
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            Pick a template, enter your details, and see a live printable preview. Your draft stays
            in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" size="sm" onClick={downloadTextResume}>
            <Download className="h-4 w-4" aria-hidden />
            Download .txt
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden />
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Template Selector */}
      <section aria-labelledby="template-heading" className="no-print space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-primary" aria-hidden />
          <h2 id="template-heading" className="text-sm font-semibold text-foreground">
            Choose a template
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATES.map((template) => {
            const selected = template.id === selectedTemplate;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => setSelectedTemplate(template.id)}
                className={cn(
                  "flex flex-col items-start rounded-xl border bg-card p-4 text-left transition-all cursor-pointer",
                  selected
                    ? "border-primary ring-2 ring-primary/20 shadow-xs"
                    : "border-border hover:border-stone-300"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">{template.name}</span>
                  {selected && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-3 w-3" aria-hidden />
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{template.preview}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <Card className="no-print lg:col-span-6">
          <CardHeader>
            <CardTitle>Your Details</CardTitle>
            <CardDescription>
              Fill in the sections below to update the live preview.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="e.g. Aarav Sharma"
                  value={draft.fullName}
                  onChange={(e) => updateField("fullName", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="builder-email">Email</Label>
                <Input
                  id="builder-email"
                  type="email"
                  placeholder="aarav@example.com"
                  value={draft.email}
                  onChange={(e) => updateField("email", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={draft.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input
                  id="linkedin"
                  type="url"
                  placeholder="linkedin.com/in/yourname"
                  value={draft.linkedin}
                  onChange={(e) => updateField("linkedin", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="github-url">GitHub URL</Label>
              <Input
                id="github-url"
                type="url"
                placeholder="github.com/yourname"
                value={draft.github}
                onChange={(e) => updateField("github", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="summary">Professional Summary</Label>
              <Textarea
                id="summary"
                rows={3}
                placeholder="2-3 concise lines highlighting your target role and strengths..."
                value={draft.summary}
                onChange={(e) => updateField("summary", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="builder-skills">Key Skills</Label>
              <Input
                id="builder-skills"
                placeholder="TypeScript, React, Node.js, PostgreSQL, Docker"
                value={draft.skills}
                onChange={(e) => updateField("skills", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="experience">Experience</Label>
              <Textarea
                id="experience"
                rows={3}
                placeholder="Software Engineer at Acme Corp (2024–Present) — Built..."
                value={draft.experience}
                onChange={(e) => updateField("experience", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="projects">Projects</Label>
              <Textarea
                id="projects"
                rows={3}
                placeholder="Project name, stack used, and measurable outcome..."
                value={draft.projects}
                onChange={(e) => updateField("projects", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="education">Education</Label>
              <Input
                id="education"
                placeholder="B.Tech in Computer Science, XYZ University (2025)"
                value={draft.education}
                onChange={(e) => updateField("education", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Live Printable Preview */}
        <div className="lg:col-span-6">
          <div className="no-print mb-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <FileText className="h-3.5 w-3.5" aria-hidden />
              Live Preview ({activeTemplate.name})
            </span>
            <span>A4 / Letter ready</span>
          </div>

          <div
            className={cn(
              "rounded-2xl border border-border bg-white p-7 shadow-sm sm:p-8 print:border-0 print:shadow-none print:p-0",
              activeTemplate.accentClass
            )}
          >
            <header className="border-b border-stone-200 pb-4">
              <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                {draft.fullName || "Your Full Name"}
              </h2>
              <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600">
                <span>{draft.email || "you@example.com"}</span>
                {draft.phone && <span>· {draft.phone}</span>}
                {draft.linkedin && <span>· {draft.linkedin}</span>}
                {draft.github && <span>· {draft.github}</span>}
              </p>
            </header>

            <div className="mt-5 space-y-5 text-sm text-stone-800">
              <section>
                <h3
                  className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    activeTemplate.headingClass
                  )}
                >
                  Summary
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-stone-700">
                  {draft.summary ||
                    "Write a concise summary of your experience, core strengths, and target role."}
                </p>
              </section>

              <section>
                <h3
                  className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    activeTemplate.headingClass
                  )}
                >
                  Skills
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                  {draft.skills || "React, TypeScript, Node.js, SQL, Git"}
                </p>
              </section>

              <section>
                <h3
                  className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    activeTemplate.headingClass
                  )}
                >
                  Experience
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-stone-700">
                  {draft.experience || "Add internships, full-time roles, and measurable impact."}
                </p>
              </section>

              <section>
                <h3
                  className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    activeTemplate.headingClass
                  )}
                >
                  Projects
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-stone-700">
                  {draft.projects || "Highlight 2–3 relevant projects with tech stack and outcomes."}
                </p>
              </section>

              <section>
                <h3
                  className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    activeTemplate.headingClass
                  )}
                >
                  Education
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                  {draft.education || "Degree, institution, and graduation year."}
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ResumeBuilderPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-96 animate-pulse rounded-2xl bg-secondary/60" />
        </main>
      }
    >
      <BuilderWorkspace />
    </Suspense>
  );
}
