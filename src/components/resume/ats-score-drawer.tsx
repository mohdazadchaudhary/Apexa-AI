"use client";

import { useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { motionTransitions } from "@/lib/motion/transitions";
import { analyzeJobDescription } from "@/lib/resume/jd-match";
import type { ResumeDraft } from "@/lib/resume/schema";

export function AtsScoreDrawer({
  open,
  onClose,
  resume,
  jobDescription,
  onJobDescriptionChange,
}: {
  open: boolean;
  onClose: () => void;
  resume: ResumeDraft;
  jobDescription: string;
  onJobDescriptionChange: (value: string) => void;
}) {
  const result = useMemo(
    () => analyzeJobDescription(resume, jobDescription),
    [resume, jobDescription]
  );
  const reducedMotion = useReducedMotionPreference();
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end bg-black/25"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: motionTransitions.exit }}
          transition={motionTransitions.enter}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="jd-inspector-title"
            initial={reducedMotion ? false : { x: motionTokens.distance.panel }}
            animate={{ x: 0 }}
            exit={{ x: motionTokens.distance.panel, transition: motionTransitions.exit }}
            transition={motionTransitions.panel}
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border bg-background"
          >
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-5 py-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                  Job description analysis
                </p>
                <h2 id="jd-inspector-title" className="mt-1 text-base font-semibold">
                  Job match inspector
                </h2>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close job match inspector"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </header>
            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <Label htmlFor="jd-input">Target job description</Label>
                <Textarea
                  id="jd-input"
                  rows={9}
                  maxLength={12000}
                  value={jobDescription}
                  onChange={(event) => onJobDescriptionChange(event.target.value)}
                  placeholder="Paste the job description to compare its skills with your resume."
                  className="resize-y text-[13px]"
                />
                <p className="text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                  {jobDescription.length.toLocaleString()} / 12,000
                </p>
              </div>
              {jobDescription.trim() ? (
                <>
                  <section className="border border-border bg-card p-4" aria-live="polite">
                    <p className="text-xs text-muted-foreground">
                      Overall Match % · recognized keyword coverage
                    </p>
                    <p className="mt-1 font-mono text-3xl font-semibold tabular-nums">
                      {result.score === null ? "—" : `${result.score}%`}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Based on recognized skills from the job description that appear in your
                      resume. It is not a hiring prediction.
                    </p>
                  </section>
                  <section className="space-y-2" aria-labelledby="matched-keywords-title">
                    <h3 id="matched-keywords-title" className="text-sm font-semibold">
                      Matched keywords{" "}
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {result.matchedKeywords.length}
                      </span>
                    </h3>
                    {result.matchedKeywords.length ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {result.matchedKeywords.map((item) => (
                          <li
                            key={item}
                            className="border border-border px-2 py-1 font-mono text-[11px]"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No recognized skills match yet.
                      </p>
                    )}
                  </section>
                  <section className="space-y-2" aria-labelledby="missing-skills-title">
                    <h3 id="missing-skills-title" className="text-sm font-semibold">
                      Missing hard skills{" "}
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {result.missingHardSkills.length}
                      </span>
                    </h3>
                    {result.missingHardSkills.length ? (
                      <ul className="flex flex-wrap gap-1.5">
                        {result.missingHardSkills.map((item) => (
                          <li
                            key={item}
                            className="border border-warning/30 bg-warning/10 px-2 py-1 font-mono text-[11px] text-warning"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No recognized skill gaps found.
                      </p>
                    )}
                  </section>
                  <section className="space-y-2" aria-labelledby="format-checks-title">
                    <h3 id="format-checks-title" className="text-sm font-semibold">
                      Formatting and section checks
                    </h3>
                    <ul className="divide-y divide-border border-y border-border">
                      {result.checks.map((check) => (
                        <li
                          key={check.id}
                          className="flex items-start justify-between gap-3 py-2.5"
                        >
                          <div>
                            <p className="text-xs font-medium">{check.label}</p>
                            <p className="mt-0.5 text-xs text-muted-foreground">{check.detail}</p>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[10px] uppercase ${check.status === "pass" ? "text-success" : "text-warning"}`}
                          >
                            {check.status === "pass" ? "Pass" : "Review"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              ) : (
                <div className="border border-dashed border-border p-5 text-center">
                  <p className="text-sm font-medium">Paste a job description to compare</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Matching is deterministic and uses recognized skills found in the JD and your
                    resume.
                  </p>
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
