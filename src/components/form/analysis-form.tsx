"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Code2,
  FileText,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface RoleOption {
  id: string;
  title: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AnalysisForm({ roles }: { roles: RoleOption[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFilePicked(file: File | undefined | null) {
    if (!file) {
      setSelectedFile(null);
      return;
    }
    setError(null);
    setSelectedFile({ name: file.name, size: file.size });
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
    if (file && fileInputRef.current) {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      fileInputRef.current.files = dataTransfer.files;
      handleFilePicked(file);
    }
  }

  function clearFile() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setSelectedFile(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const data = new FormData(event.currentTarget);
    const file = data.get("resume");
    if (!(file instanceof File) || file.size === 0) {
      setError("Choose a resume file (PDF or DOCX).");
      return;
    }
    if (!/\.(pdf|docx)$/i.test(file.name)) {
      setError("Only PDF and DOCX files are supported.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("Max file size is 5 MB.");
      return;
    }
    const roleId = String(data.get("roleId") ?? "");
    if (!roleId) {
      setError("Pick a target role.");
      return;
    }

    const cities = String(data.get("cities") ?? "")
      .split(",")
      .map((city) => city.trim())
      .filter(Boolean);
    const remoteOk = data.get("remoteOk") === "on";
    const salaryMin = Number(data.get("salaryMin") ?? 0);
    const hours = String(data.get("hours") ?? "");
    const workload = String(data.get("workload") ?? "");

    const preferences = {
      ...(salaryMin > 0
        ? { salary: { min: salaryMin, unit: "LPA", must: data.get("salaryMust") === "on" } }
        : {}),
      ...(cities.length > 0 || remoteOk
        ? { locations: { cities, remoteOk, must: data.get("locationsMust") === "on" } }
        : {}),
      ...(hours ? { hours: { type: hours, must: data.get("hoursMust") === "on" } } : {}),
      ...(workload ? { workload: { level: workload, must: data.get("workloadMust") === "on" } } : {}),
    };

    const body = new FormData();
    body.set("resume", file);
    body.set("roleId", roleId);
    const github = String(data.get("github") ?? "").trim();
    if (github) body.set("github", github);
    const linkedinText = String(data.get("linkedinText") ?? "").trim();
    if (linkedinText) body.set("linkedinText", linkedinText);
    body.set("preferences", JSON.stringify(preferences));

    setSubmitting(true);
    try {
      const response = await fetch("/api/analyses", { method: "POST", body });
      const payload = (await response.json()) as { id?: string; error?: { message?: string } };
      if (!response.ok || !payload.id) {
        setError(payload.error?.message ?? "Something went wrong. Try again.");
        return;
      }
      router.push(`/analyses/${payload.id}`);
    } catch {
      setError("Network error - check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {/* Step 1: Resume & Role */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-primary">
                <Briefcase className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <CardTitle>1. Resume and target role</CardTitle>
                <CardDescription className="mt-1">
                  Required to extract your skills, projects, and compute your fit score.
                </CardDescription>
              </div>
            </div>
            <Badge variant="default">Required</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="resume">Resume file (PDF or DOCX, max 5 MB)</Label>
            <label
              htmlFor="resume"
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-[color,border-color,background-color,box-shadow] duration-[var(--motion-fast)]",
                isDragging
                  ? "border-primary bg-accent/60"
                  : selectedFile
                    ? "border-success/40 bg-success/5"
                    : "border-border bg-background/60 hover:border-primary/50 hover:bg-accent/30"
              )}
            >
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl",
                  selectedFile
                    ? "bg-success/10 text-success"
                    : "bg-secondary text-muted-foreground"
                )}
              >
                {selectedFile ? (
                  <FileText className="h-5 w-5" aria-hidden />
                ) : (
                  <Upload className="h-5 w-5" aria-hidden />
                )}
              </div>
              {selectedFile ? (
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-foreground">{selectedFile.name}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {formatFileSize(selectedFile.size)} · Ready to analyze
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    Drop your resume here, or <span className="text-primary underline">browse</span>
                  </p>
                  <p className="text-xs text-muted-foreground">Supports PDF and DOCX up to 5 MB</p>
                </div>
              )}
            </label>
            {selectedFile && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearFile}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  Remove file
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              id="resume"
              name="resume"
              type="file"
              accept=".pdf,.docx"
              className="sr-only"
              onChange={(event) => handleFilePicked(event.target.files?.[0])}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="roleId">Target role</Label>
            <Select id="roleId" name="roleId" required defaultValue="">
              <option value="" disabled>
                Choose a target role...
              </option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.title}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Platforms */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground">
                <Code2 className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <CardTitle>2. Platform evidence</CardTitle>
                <CardDescription className="mt-1">
                  Real GitHub activity counts toward your score. If omitted, platform weight is
                  redistributed fairly.
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary">Optional</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="github">GitHub username or profile URL</Label>
            <Input
              id="github"
              name="github"
              placeholder="e.g. octocat or https://github.com/octocat"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="linkedinText">LinkedIn profile text</Label>
            <Textarea
              id="linkedinText"
              name="linkedinText"
              placeholder="Paste your About and Experience text (we never scrape LinkedIn)."
            />
          </div>
        </CardContent>
      </Card>

      {/* Step 3: Minimum requirements */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground">
                <SlidersHorizontal className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <CardTitle>3. Minimum job requirements</CardTitle>
                <CardDescription className="mt-1">
                  Blank fields are ignored and never penalised. Role attributes reflect typical
                  industry ranges.
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary">Optional</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="salaryMin">Minimum salary (LPA)</Label>
                <Switch id="salaryMust" name="salaryMust" label="Must-have" />
              </div>
              <Input
                id="salaryMin"
                name="salaryMin"
                type="number"
                min={0}
                step={0.5}
                placeholder="e.g. 6"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="cities">Preferred cities</Label>
                <Switch id="locationsMust" name="locationsMust" label="Must-have" />
              </div>
              <Input id="cities" name="cities" placeholder="Bengaluru, Mumbai, Pune" />
              <div className="pt-1">
                <Switch id="remoteOk" name="remoteOk" label="Remote is fine" />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="hours">Working hours</Label>
                <Switch id="hoursMust" name="hoursMust" label="Must-have" />
              </div>
              <Select id="hours" name="hours" defaultValue="">
                <option value="">No preference</option>
                <option value="fixed">Fixed (9-6)</option>
                <option value="flexible">Flexible</option>
                <option value="shift">Shift OK</option>
              </Select>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="workload">Workload</Label>
                <Switch id="workloadMust" name="workloadMust" label="Must-have" />
              </div>
              <Select id="workload" name="workload" defaultValue="">
                <option value="">No preference</option>
                <option value="relaxed">Relaxed</option>
                <option value="balanced">Balanced</option>
                <option value="intense">Intense is fine</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
        <p className="leading-relaxed">
          Your resume is stored privately under your account only. Personal details (name, email,
          and phone) are redacted before any external AI call, and you can delete an analysis at any
          time.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Uploading & starting analysis...
          </>
        ) : (
          <>
            Analyze my resume
            <ArrowRight className="h-4 w-4" aria-hidden />
          </>
        )}
      </Button>
    </form>
  );
}
