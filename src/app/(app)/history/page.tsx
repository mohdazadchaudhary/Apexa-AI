"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { FileText, Clock, Trash2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AnalysisSummary {
  id: string;
  target_role_id: string;
  role_title: string;
  status: string;
  profile_fit: number | null;
  created_at: string;
}

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const response = await fetch("/api/analyses");
        if (cancelled) return;
        if (!response.ok) throw new Error("Failed to load analyses");
        const data = await response.json();
        if (cancelled) return;
        setAnalyses(data);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load analyses");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function deleteAnalysis(id: string) {
    if (!confirm("Delete this analysis and its resume file?")) return;
    try {
      const response = await fetch(`/api/analyses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete analysis");
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete analysis");
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const response = await fetch("/api/analyses");
        if (cancelled) return;
        if (!response.ok) throw new Error("Failed to load analyses");
        const data = await response.json();
        if (cancelled) return;
        setAnalyses(data);
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load analyses");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 flex items-center justify-center min-h-[400px]">
        <motion.div
          animate={{ opacity: [0, 1], y: [10, 0] }}
          className="flex flex-col items-center gap-3 text-center"
        >
          <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 animate-pulse">
            <FileText className="h-5 w-5" aria-hidden />
          </div>
          <p className="text-sm text-slate-500">Loading your analyses...</p>
        </motion.div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 text-center">
        <motion.div
          animate={{ opacity: [0, 1], y: [10, 0] }}
          className="rounded-xl border border-red-100 bg-red-50 p-6 shadow-sm"
        >
          <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 mx-auto mb-3">
            <Clock className="h-5 w-5" aria-hidden />
          </div>
          <h2 className="text-lg font-bold text-red-800 mb-2">Failed to load</h2>
          <p className="text-sm text-red-600">{error}</p>
          <Button
            onClick={() => {
              setLoading(true);
              fetch("/api/analyses")
                .then((r) => r.json())
                .then((d) => setAnalyses(d))
                .then(() => setLoading(false))
                .catch((err) =>
                  setError(err instanceof Error ? err.message : "Failed to load analyses")
                );
            }}
            className="mt-4"
          >
            Try again
          </Button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <h1 className="text-2xl font-bold text-slate-800">History</h1>
        <Link href="/analyze" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">
          New Analysis
        </Link>
      </motion.div>

      {analyses.length === 0 ? (
        <motion.div
          animate={{ opacity: [0, 1], y: [10, 0] }}
          className="rounded-xl border border-slate-100 bg-white p-12 text-center shadow-sm"
        >
          <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
            <FileText className="h-6 w-6" aria-hidden />
          </div>
          <h2 className="text-lg font-bold text-slate-800 mb-2">No analyses yet</h2>
          <p className="text-sm text-slate-500 mb-6">
            Upload a resume to see your analysis history here.
          </p>
          <Link href="/analyze" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">
            Start analyzing
          </Link>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <table className="w-full text-sm divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                  Role
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                  Score
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">
                  Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analyses.map((analysis) => (
                <motion.tr
                  key={analysis.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-orange-100 flex items-center justify-center text-orange-600">
                        <FileText className="h-4 w-4" aria-hidden />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{analysis.role_title}</p>
                        <p className="text-xs text-slate-500">{analysis.target_role_id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    {analysis.profile_fit !== null ? (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-800">{analysis.profile_fit}</span>
                        <span className="text-xs text-slate-500">/100</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        analysis.status === "completed"
                          ? "bg-green-100 text-green-700"
                          : analysis.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {analysis.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">
                    {new Date(analysis.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/analyses/${analysis.id}`}
                        className="p-2 text-slate-400 hover:text-orange-600"
                        title="Open analysis"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden />
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteAnalysis(analysis.id)}
                        title="Delete analysis"
                      >
                        <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-600" aria-hidden />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </main>
  );
}
