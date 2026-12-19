import Link from "next/link";
import { ArrowRight, Code2, Info, ShieldCheck, Sparkles, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const PRINCIPLES = [
  {
    icon: Sparkles,
    title: "Code measures, AI explains",
    text: "Scores come from deterministic formulas — never from an LLM. Same input, same score, every time.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy first",
    text: "Name, email, and phone are redacted before any external AI call. Your data stays private under your account only.",
  },
  {
    icon: Users,
    title: "Built for candidates",
    text: "Transparent role expectations and minimum job requirements that filter and rank roles around your goals.",
  },
  {
    icon: Code2,
    title: "Open & inspectable",
    text: "Every component weight and scoring rule is documented and visible in your report — no black-box decisions.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-10 sm:px-6 sm:py-10">
      <div className="space-y-2">
        <Badge variant="default">
          <Info className="h-3.5 w-3.5" aria-hidden />
          About Apexa
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Transparent resume analysis for early-career talent
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Apexa turns resume claims into structured, verifiable evidence — with an explainable
          score, matched and missing skills, fact-grounded suggestions, and top-3 role matches.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {PRINCIPLES.map((item) => (
          <Card key={item.title}>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-primary">
                  <item.icon className="h-4 w-4" aria-hidden />
                </span>
                <CardTitle className="text-base">{item.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>How the pipeline works</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-primary mt-0.5">01</span>
              <span>Upload your PDF or DOCX resume and select a target role.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-primary mt-0.5">02</span>
              <span>Apexa extracts text, redacts PII, and structures your skills, projects, and experience.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-primary mt-0.5">03</span>
              <span>Deterministic formulas score your profile and rank the top 3 roles against your minimum requirements.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono text-xs font-bold text-primary mt-0.5">04</span>
              <span>Inspect the interactive visual report or export it as a PDF.</span>
            </li>
          </ol>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/analyze" className={buttonVariants()}>
          Start analyzing
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
        <Link href="/builder" className={buttonVariants({ variant: "outline" })}>
          Open Resume Builder
        </Link>
      </div>
    </main>
  );
}
