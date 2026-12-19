import { notFound } from "next/navigation";

import { AnalysisProgress } from "@/components/report/analysis-progress";
import { progressFor } from "@/lib/api/progress";
import { buildReport } from "@/lib/report";
import { getAnalysis } from "@/lib/supabase/repositories/analyses";
import { createClient } from "@/lib/supabase/server";

export default async function AnalysisPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const row = await getAnalysis(supabase, id, (await supabase.auth.getUser()).data.user?.id ?? "");

  if (!row) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <AnalysisProgress
        analysisId={row.id}
        initialStatus={row.status}
        initialProgress={progressFor(row.status)}
        initialReport={buildReport(row)}
        initialError={row.error_message}
      />
    </main>
  );
}
