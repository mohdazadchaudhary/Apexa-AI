"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Sparkles } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center max-w-2xl px-4"
      >
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6" aria-hidden />
          <h1 className="text-4xl font-bold tracking-tight">Apexa</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-md">
          AI resume analyzer. Review your resume against a job role, get an explainable score and
          concrete improvements.
        </p>
        <div className="flex gap-2">
          <Link href="/analyze" className={buttonVariants()}>
            Analyze my resume <Sparkles className="ml-1 h-4 w-4" aria-hidden />
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Sign in
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
