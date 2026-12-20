import { redirect } from "next/navigation";

import { HistoryView, type AnalysisSummary } from "@/components/history/history-view";
import { getRole } from "@/lib/config";
import { listAnalyses } from "@/lib/supabase/repositories/analyses";
import { getCurrentUser } from "@/lib/supabase/auth";

/**
 * History is fetched on the server so the list is in the first HTML response.
 * The client view only handles the interactive parts (delete, retry).
 */
export default async function HistoryPage() {
  const { supabase, user } = await getCurrentUser();
  if (!user) redirect("/login");

  const rows = await listAnalyses(supabase, user.id);
  const initialAnalyses: AnalysisSummary[] = rows.map((row) => ({
    id: row.id,
    roleId: row.target_role_id,
    roleTitle: getRole(row.target_role_id)?.title ?? row.target_role_id,
    status: row.status,
    profileFit: (row.scores as { profileFit?: number } | null)?.profileFit ?? null,
    createdAt: row.created_at,
  }));

  return <HistoryView initialAnalyses={initialAnalyses} />;
}
