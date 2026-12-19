"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Sparkles, Edit2, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const SAMPLE_TEMPLATES = [
  {
    id: "modern",
    name: "Modern Professional",
    preview: "Clean typography with accent colors",
    color: "bg-gradient-to-br from-orange-400 to-pink-500",
  },
  {
    id: "minimal",
    name: "Minimalist",
    preview: "Black and white, distraction-free",
    color: "bg-gradient-to-br from-slate-700 to-slate-900",
  },
  {
    id: "creative",
    name: "Creative Designer",
    preview: "Bold layout for creative roles",
    color: "bg-gradient-to-br from-purple-500 to-pink-600",
  },
  {
    id: "tech",
    name: "Tech Stack",
    preview: "Skills-first for engineering roles",
    color: "bg-gradient-to-br from-blue-500 to-cyan-500",
  },
];

const FORM_FIELDS = [
  { label: "Full Name", placeholder: "e.g. Mohd Azad Chaudhary", type: "text" },
  { label: "Email", placeholder: "e.g. azad@example.com", type: "email" },
  { label: "Phone", placeholder: "+91 98765 43210", type: "tel" },
  { label: "LinkedIn URL", placeholder: "linkedin.com/in/yourname", type: "url" },
  { label: "GitHub URL", placeholder: "github.com/yourname", type: "url" },
  { label: "Summary / Objective", placeholder: "Tell us about yourself in 2-3 lines...", type: "textarea" },
  { label: "Key Skills", placeholder: "React, Node.js, SQL, Git...", type: "text" },
  { label: "Experience", placeholder: "Software Engineer at XYZ (2 years)...", type: "textarea" },
  { label: "Projects", placeholder: "Project name, tech stack, outcome...", type: "textarea" },
  { label: "Education", placeholder: "Degree, college, year...", type: "text" },
];

export default function ResumeBuilderPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center pb-8"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-lg shadow-orange-200">
          <Sparkles className="h-8 w-8 text-white" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">Create a Better Resume</h1>
        <p className="text-slate-600 max-w-md">
          Build a polished, ATS-friendly resume from scratch or pick a sample template.
          Your data stays private — nothing is shared externally.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-800">Choose a template</h2>
          <div className="space-y-3">
            {SAMPLE_TEMPLATES.map((template) => (
              <motion.div
                key={template.id}
                whileHover={{ y: -5 }}
                className="rounded-xl border-2 border-slate-100 p-4 cursor-pointer transition-colors hover:border-orange-400/50 hover:bg-orange-50/20"
              >
                <div className={`h-14 rounded-xl mb-4 ${template.color} flex items-center justify-center shadow-sm`}>
                  <Palette className="h-6 w-6 text-white" aria-hidden />
                </div>
                <h3 className="text-sm font-medium text-slate-700">{template.name}</h3>
                <p className="text-xs text-slate-500">{template.preview}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Your Details</h2>
            <Button variant="outline" size="sm">
              <Edit2 className="h-4 w-4 mr-2" aria-hidden />
              Edit template
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {FORM_FIELDS.map((field) => (
              <motion.div
                key={field.label}
                className="space-y-2 transition-colors"
                whileHover={{ borderColor: "orange-400/50" }}
              >
                <label className="text-sm font-medium text-slate-700 block">
                  {field.label}
                </label>
                {field.type === "textarea" ? (
                  <Textarea
                    placeholder={field.placeholder}
                    rows={2}
                    className="border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                  />
                ) : (
                  <Input
                    placeholder={field.placeholder}
                    type={field.type}
                    className="border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center"
      >
        <h2 className="text-lg font-bold text-slate-800 mb-2">Preview & Export</h2>
        <p className="text-slate-600 text-sm mb-6">
          Fill in your details above to see a live preview.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="#" className="px-4 py-2 border border-orange-400 text-orange-600 rounded-lg font-medium hover:bg-orange-50 transition-colors">
            Preview PDF
          </Link>
          <Link href="#" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors">
            Download Resume
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
