"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Sparkles, ArrowRight, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  const features = [
    {
      icon: FileText,
      title: "Explainable scores",
      text: "Formula-based scoring — no AI guesses. Same input, same score, every time.",
      color: "bg-orange-100 text-orange-600",
    },
    {
      icon: Sparkles,
      title: "Smart suggestions",
      text: "Rewrites grounded in your resume facts — nothing invented.",
      color: "bg-pink-100 text-pink-600",
    },
    {
      icon: ArrowRight,
      title: "Top 3 roles",
      text: "Best-fit roles respecting your salary, location, hours & workload.",
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: ShieldCheck,
      title: "Privacy first",
      text: "Name, email & phone redacted before any external AI call.",
      color: "bg-green-100 text-green-600",
    },
    {
      icon: CheckCircle2,
      title: "GitHub evidence",
      text: "Real platform activity counts toward your score — not just claims.",
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Users,
      title: "Built for students",
      text: "Free-tier friendly, role data you can edit, minimums that filter roles.",
      color: "bg-indigo-100 text-indigo-600",
    },
  ];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center gap-6 text-center max-w-3xl px-4"
      >
        <div className="flex items-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-orange-200">
            <FileText className="h-7 w-7" aria-hidden />
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-slate-800">Apexa</h1>
        </div>
        <p className="text-lg text-slate-600 max-w-md leading-relaxed">
          AI resume analyzer. Review your resume against a job role, get an explainable score and
          concrete improvements.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link href="/analyze" className={buttonVariants()}>
            Analyze my resume <Sparkles className="ml-1 h-4 w-4" aria-hidden />
          </Link>
          <Link href="/builder" className={buttonVariants({ variant: "outline" })}>
            Resume Builder
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Sign in
          </Link>
        </div>
        <div className="mt-8 flex gap-3 items-center justify-center text-sm text-slate-500">
          <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
          <span>Private · Deterministic scoring · No scraping</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="grid gap-4 md:grid-cols-3 w-full max-w-4xl px-4 mt-12"
      >
        {features.map((feature) => (
          <motion.div
            key={feature.title}
            whileHover={{ y: -5 }}
            className="rounded-xl border border-orange-100 bg-white p-6 shadow-sm flex flex-col gap-3"
          >
            <div className={`h-12 w-12 rounded-lg ${feature.color} flex items-center justify-center shadow-sm`}>
              <feature.icon className="h-6 w-6" aria-hidden />
            </div>
            <h3 className="text-sm font-bold text-slate-800">{feature.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{feature.text}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="w-full max-w-4xl px-4 py-12"
      >
        <h2 className="text-2xl font-bold text-slate-800 mb-8 text-center">How it works</h2>
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {[
            { step: "1", title: "Upload", text: "Upload your PDF/DOCX resume and pick a target role." },
            { step: "2", title: "Analyze", text: "We extract, score and match your profile against the role." },
            { step: "3", title: "Improve", text: "Get suggestions, missing keywords and top-3 role fits." },
          ].map((step) => (
            <motion.div
              key={step.step}
              whileHover={{ scale: 1.02 }}
              className="flex gap-3"
            >
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm shadow-sm">
                {step.step}
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800">{step.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{step.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        className="w-full max-w-4xl px-4 py-12 border-t border-slate-200"
      >
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Trusted by job seekers</h2>
            <p className="text-sm text-slate-500">Transparent scoring you can understand and trust.</p>
          </div>
          <div className="flex gap-2 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <span className="text-yellow-400">★</span> 4.8 / 5.0
            </span>
            <span>·</span>
            <span>10,000+ analyses</span>
            <span>·</span>
            <span>95% completion rate</span>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
