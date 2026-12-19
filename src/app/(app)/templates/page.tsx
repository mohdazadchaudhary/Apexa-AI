import Link from "next/link";
import { ArrowRight, Code2, FileText, Layers, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { listTemplates } from "@/lib/supabase/repositories/platform";
import { createClient } from "@/lib/supabase/server";

const TEMPLATES = [
  {
    id: "modern",
    builderId: "modern",
    name: "Modern Professional",
    category: "General & Product",
    preview: "Clean typography with warm accent headers — balanced for corporate and startup roles.",
    accent: "bg-primary",
    icon: FileText,
  },
  {
    id: "minimal",
    builderId: "minimal",
    name: "Minimalist",
    category: "ATS Classic",
    preview: "Monochrome, distraction-free layout built for strict applicant tracking systems.",
    accent: "bg-stone-800",
    icon: Layers,
  },
  {
    id: "creative",
    builderId: "creative",
    name: "Creative Designer",
    category: "Design & UI/UX",
    preview: "Expressive layout with clear visual hierarchy for design, product, and content roles.",
    accent: "bg-violet-600",
    icon: Sparkles,
  },
  {
    id: "tech",
    builderId: "tech",
    name: "Tech Stack",
    category: "Engineering",
    preview: "Skills-first structure highlighting technical stack, systems, and GitHub projects.",
    accent: "bg-sky-600",
    icon: Code2,
  },
  {
    id: "executive",
    builderId: "modern",
    name: "Executive",
    category: "Leadership",
    preview: "Senior-level structure emphasizing ownership, team scale, and business outcomes.",
    accent: "bg-emerald-600",
    icon: FileText,
  },
  {
    id: "fresher",
    builderId: "minimal",
    name: "Fresher Friendly",
    category: "Students & Grads",
    preview: "Designed for students and entry-level candidates leading with projects and education.",
    accent: "bg-amber-600",
    icon: FileText,
  },
] as const;

export default async function TemplatesPage() {
  const supabase = await createClient();
  // Admin-published templates; empty when the platform migration has not run.
  const published = await listTemplates(supabase, "resume_templates", {
    publishedOnly: true,
  }).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-10 sm:px-6 sm:py-10">
      <div className="space-y-2">
        <Badge variant="default">
          <FileText className="h-3.5 w-3.5" aria-hidden />
          ATS-Ready Layouts
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Resume Templates
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Pick a starter layout for the Resume Builder. Every template uses clean, single-column
          text structure so ATS parsers read your experience accurately.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template) => (
          <Card key={template.id} className="flex flex-col justify-between transition-all hover:border-stone-300 hover:shadow-sm">
            <div>
              <CardHeader className="pb-3">
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-xs ${template.accent}`}
                  >
                    <template.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <Badge variant="secondary">{template.category}</Badge>
                </div>
                <CardTitle className="text-base">{template.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-muted-foreground">{template.preview}</p>
              </CardContent>
            </div>

            <CardFooter className="pt-2">
              <Link
                href={`/builder?template=${template.builderId}`}
                className={buttonVariants({ variant: "outline", className: "w-full" })}
              >
                Use this template
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      {published.length > 0 && (
        <section className="space-y-3" aria-labelledby="library-templates">
          <h2 id="library-templates" className="text-lg font-semibold tracking-tight">
            From the Apexa library
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {published.map((template) => (
              <Card key={template.id} className="flex flex-col justify-between">
                <div>
                  <CardHeader className="pb-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                        <Layers className="h-5 w-5" aria-hidden />
                      </span>
                      <Badge variant="secondary">{template.category}</Badge>
                    </div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {template.description}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">Version {template.version}</p>
                  </CardContent>
                </div>
                <CardFooter className="pt-2">
                  <Link
                    href={`/builder?template=${template.id}`}
                    className={buttonVariants({ variant: "outline", className: "w-full" })}
                  >
                    Use this template
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      )}

      <Card className="bg-accent/50 border-primary/20">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">Already have a resume?</h2>
            <p className="text-sm text-muted-foreground">
              Upload your existing PDF or DOCX to get an instant role-fit score and keyword check.
            </p>
          </div>
          <Link href="/analyze" className={buttonVariants()}>
            Analyze existing resume
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
