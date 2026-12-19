"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Users, Info, Code2 } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center pb-8"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-lg shadow-orange-200">
          <Info className="h-8 w-8 text-white" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">About Apexa</h1>
        <p className="text-slate-600 max-w-md">
          Transparent, explainable resume analysis for students, freshers and early-career
          professionals.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <h2 className="text-lg font-bold text-slate-800">Our mission</h2>
        <p className="text-slate-600 leading-relaxed">
          Every year millions of candidates enter the job market with resumes that list skills
          they cannot easily prove. Apexa AI turns resume claims into verified proof — with an
          explainable score, matched and missing skills, concrete suggestions, and top-3 role
          recommendations that respect your minimum job requirements.
        </p>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            icon: Sparkles,
            title: "Code measures, AI explains",
            text: "Scores come from deterministic formulas — never from an LLM. Same input, same score, every time.",
            color: "bg-orange-100 text-orange-600",
          },
          {
            icon: ShieldCheck,
            title: "Privacy first",
            text: "Name, email and phone are redacted before any external AI call. Your data is stored privately under your account only.",
            color: "bg-green-100 text-green-600",
          },
          {
            icon: Users,
            title: "Built for students",
            text: "Free-tier friendly, role knowledge base you can edit, and minimum job requirements that filter and rank roles for you.",
            color: "bg-indigo-100 text-indigo-600",
          },
          {
            icon: Code2,
            title: "Open & transparent",
            text: "All scoring formulas are public in the docs. No black-box AI decisions on your career.",
            color: "bg-blue-100 text-blue-600",
          },
        ].map((feature) => (
          <motion.div
            key={feature.title}
            whileHover={{ y: -5 }}
            className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <div className={`${feature.color} rounded-lg p-3 flex items-center justify-center mb-3 shadow-sm`}>
              <feature.icon className="h-6 w-6" aria-hidden />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mb-2">{feature.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{feature.text}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <h2 className="text-lg font-bold text-slate-800 mb-4">How it works</h2>
        <ol className="space-y-4 text-slate-600">
          <li className="flex gap-3">
            <span className="text-orange-600 font-bold w-6">1</span>
            Upload your PDF/DOCX resume and pick a target role.
          </li>
          <li className="flex gap-3">
            <span className="text-orange-600 font-bold w-6">2</span>
            We extract and score your skills, projects and experience against the role.
          </li>
          <li className="flex gap-3">
            <span className="text-orange-600 font-bold w-6">3</span>
            Get suggestions, missing keywords, and top-3 role matches with your minimums applied.
          </li>
          <li className="flex gap-3">
            <span className="text-orange-600 font-bold w-6">4</span>
            View the visual report and download your analysis.
          </li>
        </ol>
      </motion.div>

      <div className="flex gap-3 justify-center">
        <Link href="/analyze" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">
          Start analyzing
        </Link>
        <Link href="/builder" className="px-4 py-2 border border-orange-400 text-orange-600 rounded-lg font-medium hover:bg-orange-50 transition-colors">
          Try the builder
        </Link>
      </div>
    </main>
  );
}
