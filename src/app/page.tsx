import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Gauge,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

import { AppFooter } from "@/components/layout/app-footer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Gauge,
    title: "Deterministic scoring",
    description:
      "Every point comes from transparent, weighted formulas. Same resume and role always produce the exact same score.",
  },
  {
    icon: Sparkles,
    title: "Fact-grounded rewrites",
    description:
      "AI bullet suggestions only refine facts already present in your resume — nothing fabricated or exaggerated.",
  },
  {
    icon: Target,
    title: "Top 3 role matches",
    description:
      "Ranks best-fit roles while respecting your minimum salary, locations, working hours, and workload preferences.",
  },
  {
    icon: ShieldCheck,
    title: "PII redaction built in",
    description:
      "Name, email, and phone are stripped before any external AI call. Your documents remain private to your account.",
  },
  {
    icon: Code2,
    title: "GitHub evidence",
    description:
      "Connect your GitHub username so real repositories, stars, and recent commits strengthen your profile score.",
  },
  {
    icon: Lock,
    title: "No scraping, no lock-in",
    description:
      "Uses official GitHub REST APIs and optional pasted text. Export reports to PDF or delete your data anytime.",
  },
] as const;

const STEPS = [
  {
    step: "01",
    title: "Upload resume & set preferences",
    description:
      "Drop a PDF or DOCX resume, choose a target role, and optionally add your GitHub or minimum job requirements.",
  },
  {
    step: "02",
    title: "Extract, redact & score",
    description:
      "Apexa strips personal contact info, parses skills and projects, and scores every component with visible weights.",
  },
  {
    step: "03",
    title: "Review report & top-3 roles",
    description:
      "Inspect missing ATS keywords, rewritten bullet suggestions, and your top 3 best-fit roles in one exportable view.",
  },
] as const;

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/90 shadow-[0_4px_18px_-16px_rgb(20_24_72_/_35%)]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <FileText className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-lg">Apexa</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">
              Features
            </Link>
            <Link href="#how-it-works" className="hover:text-foreground transition-colors">
              How it works
            </Link>
            <Link href="/improve" className="hover:text-foreground transition-colors">
              Resume Improver
            </Link>
            <Link href="/templates" className="hover:text-foreground transition-colors">
              Templates
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Sign in
            </Link>
            <Link href="/analyze" className={buttonVariants({ size: "sm" })}>
              Analyze resume
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border bg-background">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
            <div className="space-y-6 lg:col-span-7">
              <Badge variant="default" className="px-3 py-1">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Code measures · AI explains
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
                Transparent resume scoring built for real career decisions.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Evaluate your resume against a target role with deterministic formulas, spot missing
                ATS keywords, get fact-grounded bullet rewrites, and discover your top 3 best-fit
                roles.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/analyze" className={buttonVariants({ size: "lg" })}>
                  Analyze my resume
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link
                  href="/builder"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Open Resume Builder
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />
                  PDF & DOCX up to 5 MB
                </span>
                <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />
                  PII redacted before AI calls
                </span>
                <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden />
                  Exportable visual report
                </span>
              </div>
            </div>

            {/* Hero Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-primary/20 bg-card/90 p-6 shadow-[0_30px_80px_-42px_rgb(81_70_229_/_42%)]">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Sample Breakdown
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-foreground">
                      Full-Stack Developer
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-3xl font-bold tabular-nums text-primary">
                      82
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">/100</span>
                  </div>
                </div>

                <div className="mt-5 space-y-3.5">
                  {[
                    { label: "Skills match", value: 88, color: "bg-primary" },
                    { label: "Projects & impact", value: 80, color: "bg-info" },
                    { label: "Experience", value: 74, color: "bg-success" },
                    { label: "ATS keywords", value: 85, color: "bg-warning" },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-foreground">{item.label}</span>
                        <span className="font-mono font-semibold tabular-nums text-muted-foreground">
                          {item.value}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn("h-full rounded-full", item.color)}
                          style={{ width: `${item.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-border bg-background p-3.5">
                  <p className="text-xs font-semibold text-foreground">Top matched roles</p>
                  <div className="mt-2 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">1. Full-Stack Developer</span>
                      <Badge variant="success" className="font-mono">82% fit</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">2. Frontend Engineer</span>
                      <Badge variant="secondary" className="font-mono">78% fit</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">3. Backend Developer</span>
                      <Badge variant="secondary" className="font-mono">71% fit</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Entry Point 1: AI Resume Improver */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-primary/25 bg-accent/40 p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl space-y-2">
              <Badge variant="default">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                New Feature
              </Badge>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Improve Your Resume with AI
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Transform your existing resume into a professional, ATS-friendly resume using
                AI-powered insights.
              </p>
            </div>
            <Link
              href="/improve"
              className={cn(buttonVariants({ size: "lg" }), "shrink-0")}
            >
              Improve My Resume
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Why Apexa
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for clarity, privacy, and verifiable proof
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Every score component is visible and reproducible — no black-box ratings.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-border/80 bg-card p-6 shadow-[var(--surface-shadow)] transition-colors duration-200 hover:border-primary/40"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <feature.icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-border bg-card/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Workflow
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From resume upload to actionable report
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border/80 bg-card p-6 shadow-[var(--surface-shadow)]"
                >
                  <span className="font-mono text-xs font-bold text-primary">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-foreground">
                  Ready to benchmark your resume?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Upload a PDF or DOCX and get your deterministic breakdown in under a minute.
                </p>
              </div>
              <Link href="/analyze" className={buttonVariants({ size: "lg" })}>
                Start analysis
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
