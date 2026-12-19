import { Sparkles } from "lucide-react";

import { ResumeImprover, type InitialAnalysisContext } from "@/components/improve/resume-improver";
import { Badge } from "@/components/ui/badge";
import { config, getRole } from "@/lib/config";
import { getAnalysis } from "@/lib/supabase/repositories/analyses";
import { createClient } from "@/lib/supabase/server";

export default async function ImprovePage({
  searchParams,
}: {
  searchParams: Promise<{ analysisId?: string }>;
}) {
  const { analysisId } = await searchParams;
  const roles = config.roles.map(({ id, title }) => ({ id, title }));

  let initialAnalysis: InitialAnalysisContext | null = null;
  if (analysisId) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const row = await getAnalysis(supabase, analysisId, user.id);
      if (row && row.resume_path) {
        initialAnalysis = {
          analysisId: row.id,
          fileName: row.resume_path.split("/").pop() ?? "resume.pdf",
          targetRoleId: row.target_role_id,
          targetRoleTitle: getRole(row.target_role_id)?.title ?? row.target_role_id,
        };
      }
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="no-print mb-8 space-y-2">
        <Badge variant="default">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          AI Resume Improver
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Improve Your Resume with AI
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Analyse your resume across 10 quality and ATS dimensions, get truthful section-by-section
          rewrites, edit the improved draft, and export a clean PDF.
        </p>
      </div>

      <ResumeImprover roles={roles} initialAnalysis={initialAnalysis} />
    </main>
  );
}
