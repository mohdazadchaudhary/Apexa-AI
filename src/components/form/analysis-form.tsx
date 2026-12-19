"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, ShieldCheck, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export interface RoleOption {
  id: string;
  title: string;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.fieldset
      initial="hidden"
      animate="visible"
      variants={itemVariants}
      className="space-y-4 rounded-lg border p-4"
    >
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {hint && <p className="text-muted-foreground -mt-2 text-xs">{hint}</p>}
      {children}
    </motion.fieldset>
  );
}

function MustToggle({ id, name }: { id: string; name: string }) {
  return (
    <label htmlFor={id} className="text-muted-foreground flex items-center gap-2 text-xs">
      <input id={id} name={name} type="checkbox" className="h-3.5 w-3.5 rounded border-input" />
      Must-have
    </label>
  );
}

export function AnalysisForm({ roles }: { roles: RoleOption[] }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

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
    <motion.form
      initial="hidden"
      animate="visible"
      variants={itemVariants}
      onSubmit={onSubmit}
      className="space-y-6"
      noValidate
    >
      <Section title="Resume and role">
        <div className="space-y-2">
          <Label htmlFor="resume">Resume (PDF or DOCX, max 5 MB)</Label>
          <label
            htmlFor="resume"
            className="hover:border-foreground/40 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed px-4 py-6 text-center transition-colors"
          >
            <Upload className="text-muted-foreground h-5 w-5" aria-hidden />
            <span className="text-sm font-medium">{fileName ?? "Click to choose a file"}</span>
            <span className="text-muted-foreground text-xs">PDF or DOCX</span>
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.docx"
            className="sr-only"
            onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="roleId">Target role</Label>
          <Select id="roleId" name="roleId" required defaultValue="">
            <option value="" disabled>
              Choose a role
            </option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.title}
              </option>
            ))}
          </Select>
        </div>
      </Section>

      <Section title="Platforms" hint="Optional - real activity counts as evidence.">
        <div className="space-y-2">
          <Label htmlFor="github">GitHub username or profile URL</Label>
          <Input id="github" name="github" placeholder="e.g. mohdazadchaudhary" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="linkedinText">LinkedIn profile text</Label>
          <Textarea
            id="linkedinText"
            name="linkedinText"
            placeholder="Paste your About + Experience text (we never scrape LinkedIn)."
          />
        </div>
      </Section>

      <Section
        title="My minimum requirements"
        hint="Optional - blank fields are ignored, never penalised. Values for roles are typical."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="salaryMin">Minimum salary (LPA)</Label>
              <MustToggle id="salaryMust" name="salaryMust" />
            </div>
            <Input id="salaryMin" name="salaryMin" type="number" min={0} step={0.5} placeholder="e.g. 6" />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="cities">Locations</Label>
              <MustToggle id="locationsMust" name="locationsMust" />
            </div>
            <Input id="cities" name="cities" placeholder="Mumbai, Pune" />
            <label htmlFor="remoteOk" className="flex items-center gap-2 text-xs">
              <input id="remoteOk" name="remoteOk" type="checkbox" className="h-3.5 w-3.5 rounded border-input" />
              Remote is fine
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="hours">Working hours</Label>
              <MustToggle id="hoursMust" name="hoursMust" />
            </div>
            <Select id="hours" name="hours" defaultValue="">
              <option value="">No preference</option>
              <option value="fixed">Fixed (9-6)</option>
              <option value="flexible">Flexible</option>
              <option value="shift">Shift OK</option>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="workload">Workload</Label>
              <MustToggle id="workloadMust" name="workloadMust" />
            </div>
            <Select id="workload" name="workload" defaultValue="">
              <option value="">No preference</option>
              <option value="relaxed">Relaxed</option>
              <option value="balanced">Balanced</option>
              <option value="intense">Intense is fine</option>
            </Select>
          </div>
        </div>
      </Section>

      <div className="bg-muted/50 text-muted-foreground flex items-start gap-2 rounded-md p-3 text-xs">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          Your resume is stored privately and only you can access it. Your name, email and phone are
          removed before any external AI call. You can delete an analysis at any time.
        </p>
      </div>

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

      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {submitting ? "Uploading..." : "Analyze my resume"}
      </Button>
    </motion.form>
  );
}
