import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Gauge,
  Lock,
  ShieldCheck,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";

import { AppFooter } from "@/components/layout/app-footer";
import { Logo } from "@/components/layout/logo";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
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

const FAQ = [
  {
    q: "What exactly does Apexa score?",
    a: "Profile fit for a target role: skills 35%, projects 20%, experience 15%, platform (GitHub) 15%, ATS keywords 10% and college credibility 5%. Each component is shown with its weight, and missing platform data redistributes its weight instead of penalising you.",
  },
  {
    q: "Is the score an AI guess?",
    a: "No. The score is computed by deterministic code from your parsed resume and the role knowledge base - the same inputs always give the same score. The AI only parses text, rewrites bullets and explains.",
  },
  {
    q: "Is my resume private?",
    a: "Yes. Resumes live in a private storage bucket, rows are protected by row-level security, and your name, email and phone are redacted before any external AI call.",
  },
  {
    q: "Which files can I upload?",
    a: "PDF and DOCX up to 5 MB. Scanned PDFs are handled with an OCR fallback.",
  },
  {
    q: "Does a good score guarantee a job?",
    a: "No. It is a readiness indicator, not a hiring prediction. It shows what matches the role and what to improve next.",
  },
] as const;

/**
 * Auth-aware header control, streamed separately: the rest of the landing
 * page must never wait on the Supabase session check (it blocked LCP).
 */
async function HeaderAccount() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
        Sign in
      </Link>
    );
  }
  const displayName = user.email?.split("@")[0] ?? "Account";
  return (
    <Link
      href="/profile"
      className={buttonVariants({ variant: "ghost", size: "sm" })}
      aria-label={`Profile of ${displayName}`}
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
        {displayName.charAt(0).toUpperCase()}
      </span>
      <span className="hidden sm:inline">{displayName}</span>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />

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
            <Link href="#faq" className="hover:text-foreground transition-colors">
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Suspense
              fallback={
                <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                  Sign in
                </Link>
              }
            >
              <HeaderAccount />
            </Suspense>
            <Link href="/analyze" className={buttonVariants({ size: "sm" })}>
              Analyze resume
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(800px circle at 50% 0%, var(--hero-glow), transparent 65%)" }}
          />
          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:pb-20">
            <div className="mx-auto max-w-4xl space-y-7 text-center">
              {/* The hero is the LCP candidate: it must paint on first HTML, so no opacity-0 motion wrapper here. */}
              <div className="space-y-7">
                <Badge variant="default" className="px-3 py-1">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                  From claim to proof
                </Badge>

                <h1 className="text-5xl font-semibold leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-8xl">
                  Know what your
                  <br />
                  resume <span className="bg-gradient-to-r from-[#F97316] via-[#EC4899] to-[#8B5CF6] bg-clip-text text-transparent">proves</span>.
                </h1>

                <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Compare your experience with a target role. See the skills and keywords that match,
                  what is missing, and how each score is calculated.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link href="/analyze" className={buttonVariants({ size: "lg" })}>
                    Analyze my resume
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                  <Link href="/builder" className={buttonVariants({ variant: "outline", size: "lg" })}>
                    Open Resume Builder
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-muted-foreground">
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
            </div>

            {/* Hero Preview Card */}
            <div className="mx-auto mt-16 max-w-4xl">
              <TiltCard className="rounded-lg" contentClassName="rounded-lg border border-border bg-card p-5 shadow-[var(--surface-shadow)] sm:p-7">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Resume fit / sample data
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
                          className={cn("h-full rounded-full transition-[width] duration-700", item.color)}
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
              </TiltCard>
            </div>
          </div>
        </section>

        {/* Before / after rewrite */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
            <Reveal className="space-y-4">
              <Badge variant="secondary">
                <Wand2 className="h-3.5 w-3.5" aria-hidden />
                Grounded rewriting
              </Badge>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                See a bullet rewritten for the role.
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                Apexa does not just say &quot;add metrics&quot;. It rewrites the bullet using only facts
                that already exist in your resume - and asks you for a real number when one is
                missing. It never invents one.
              </p>
              <Link href="/improve" className={buttonVariants({ variant: "outline" })}>
                Try the Resume Improver
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>

            <Reveal className="space-y-3">
              <div className="rounded-xl border border-border bg-background p-4">
                <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Before
                </p>
                <p className="text-sm text-muted-foreground line-through decoration-destructive/40">
                  Responsible for working on the Android app and fixing bugs.
                </p>
              </div>
              <div className="rounded-xl border border-primary/30 bg-accent/50 p-4">
                <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
                  After / grounded rewrite
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  Built Kotlin features for the Android app with Jetpack Compose and MVVM,
                  cutting crash reports by <span className="rounded bg-secondary px-1 font-mono text-xs">[add your real %]</span>.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["Kotlin", "Jetpack Compose", "MVVM", "impact verb"].map((chip) => (
                    <span key={chip} className="rounded-full border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">Illustrative example - the placeholder is where you add a verified number.</p>
            </Reveal>
          </div>
        </section>

        {/* AI Resume Improver entry */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 rounded-lg border border-border bg-card p-6 shadow-[var(--surface-shadow)] sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl space-y-2">
              <Badge variant="default">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                AI Resume Improver
              </Badge>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Improve Your Resume with AI
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                A 10-dimension audit with section-by-section rewrites, an editable improved draft
                and a clean PDF export.
              </p>
            </div>
            <Link href="/improve" className={cn(buttonVariants({ size: "lg" }), "shrink-0")}>
              Improve My Resume
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Why Apexa</p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Built for clarity, privacy, and verifiable proof
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Every score component is visible and reproducible — no black-box ratings.
            </p>
          </div>

          <StaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <StaggerItem
                key={feature.title}
                className="motion-card rounded-lg border border-border bg-card p-6 shadow-[var(--surface-shadow)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                  <feature.icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Workflow</p>
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                From resume upload to actionable report
              </h2>
            </div>

            <StaggerGroup className="mt-10 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <StaggerItem
                  key={item.step}
                  className="motion-card rounded-lg border border-border bg-card p-6 shadow-[var(--surface-shadow)]"
                >
                  <span className="font-mono text-xs font-bold text-primary">STEP {item.step}</span>
                  <h3 className="mt-2 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGroup>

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

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="space-y-2 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">FAQ</p>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Resume analysis, answered.
            </h2>
          </div>
          <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
            {FAQ.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-medium text-foreground">
                  {item.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
