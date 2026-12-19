import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listTemplates } from "@/lib/supabase/repositories/platform";
import { createClient } from "@/lib/supabase/server";
import { mergeResumeTemplates, type ApiResumeTemplate } from "@/lib/templates/resume";
import { ResumeTemplateCard } from "@/components/templates/resume-template-card";

export default async function TemplatesPage() {
  const supabase = await createClient();
  let published: Awaited<ReturnType<typeof listTemplates>> = [];
  let libraryUnavailable = false;
  try {
    published = await listTemplates(supabase, "resume_templates", {
      publishedOnly: true,
    });
  } catch (error) {
    console.error("Could not load published resume templates.", error);
    libraryUnavailable = true;
  }
  const templates = mergeResumeTemplates(
    published.map((template): ApiResumeTemplate => ({
      id: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      previewImage: template.preview_image,
      version: template.version,
      data: template.template_data,
    }))
  );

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
        {templates.map((template) => (
          <ResumeTemplateCard key={template.id} template={template} />
        ))}
      </div>
      {libraryUnavailable && (
        <p role="status" className="text-sm text-muted-foreground">
          Published templates could not be loaded. Built-in templates are still available.
        </p>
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
