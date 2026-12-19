"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Sparkles } from "lucide-react";
import { ArrowRight } from "lucide-react";

const TEMPLATES = [
  {
    id: "modern",
    name: "Modern Professional",
    preview: "Clean typography with accent colors — perfect for corporate and startup roles.",
    color: "from-orange-400 to-pink-500",
    icon: FileText,
  },
  {
    id: "minimal",
    name: "Minimalist",
    preview: "Black and white, distraction-free — ideal for conservative industries.",
    color: "from-slate-700 to-slate-900",
    icon: FileText,
  },
  {
    id: "creative",
    name: "Creative Designer",
    preview: "Bold layout for creative roles — UI/UX, design, marketing.",
    color: "from-purple-500 to-pink-600",
    icon: Sparkles,
  },
  {
    id: "tech",
    name: "Tech Stack",
    preview: "Skills-first layout for engineering and developer roles.",
    color: "from-blue-500 to-cyan-500",
    icon: FileText,
  },
  {
    id: "executive",
    name: "Executive",
    preview: "Senior-level design with emphasis on leadership and achievements.",
    color: "from-emerald-500 to-teal-600",
    icon: FileText,
  },
  {
    id: "fresher",
    name: "Fresher Friendly",
    preview: "Designed for students and entry-level candidates with limited experience.",
    color: "from-rose-500 to-amber-500",
    icon: FileText,
  },
];

export default function TemplatesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center pb-8"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-lg shadow-orange-200">
          <FileText className="h-8 w-8 text-white" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">Sample Templates</h1>
        <p className="text-slate-600 max-w-md">
          Pick a starter template for your resume builder. All templates are ATS-friendly
          and fully customizable.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template) => (
          <motion.div
            key={template.id}
            whileHover={{ y: -8 }}
            className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all hover:shadow-md"
          >
            <div className={`h-20 rounded-2xl mb-4 flex items-center justify-center text-white shadow-lg ${template.color}`}>
              <template.icon className="h-10 w-10" aria-hidden />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">{template.name}</h3>
            <p className="text-sm text-slate-600 mb-6">{template.preview}</p>
            <Link
              href="/builder"
              className="w-full text-xs font-semibold border-orange-400 text-orange-600 hover:bg-orange-50 flex items-center justify-center gap-2"
            >
              Use this template <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-orange-100 bg-orange-50 p-8 text-center"
      >
        <h2 className="text-lg font-bold text-orange-800 mb-3">Ready to build?</h2>
        <p className="text-sm text-orange-700 mb-4">
          Start from scratch or pick any template above — your data stays private.
        </p>
        <Link href="/builder" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">
          Open Resume Builder
        </Link>
      </motion.div>
    </main>
  );
}
