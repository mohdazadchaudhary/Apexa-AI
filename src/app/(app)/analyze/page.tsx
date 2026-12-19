import { Sparkles } from "lucide-react";

import { AnalysisForm } from "@/components/form/analysis-form";
import { Badge } from "@/components/ui/badge";
import { config } from "@/lib/config";

export default function AnalyzePage() {
  const roles = config.roles.map(({ id, title }) => ({ id, title }));

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-8 space-y-2">
        <Badge variant="default">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
          Deterministic Evaluation
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          New Resume Analysis
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Upload your resume, pick a target role, and optionally add platform links or minimum job
          requirements to filter your top 3 matches.
        </p>
      </div>

      <AnalysisForm roles={roles} />
    </main>
  );
}
