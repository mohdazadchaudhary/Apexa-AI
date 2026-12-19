import { AnalysisForm } from "@/components/form/analysis-form";
import { config } from "@/lib/config";

export default function AnalyzePage() {
  const roles = config.roles.map(({ id, title }) => ({ id, title }));

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">New analysis</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        Upload your resume, pick a target role, and optionally set your minimum job requirements.
      </p>
      <div className="mt-6">
        <AnalysisForm roles={roles} />
      </div>
    </main>
  );
}
