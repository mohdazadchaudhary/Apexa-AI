"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { Button, buttonVariants } from "@/components/ui/button";

/**
 * Route-level error boundary. Never shows the raw message: it can contain
 * internal details. `digest` is the safe id to quote to support.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-[var(--surface-shadow)] sm:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-warning/15 text-warning">
            <AlertTriangle className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Something went wrong</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This page could not be loaded. Your saved data is not affected - try again, and if it
            keeps happening contact support.
          </p>
          {error.digest && (
            <p className="mt-2 font-mono text-[11px] text-muted-foreground">
              Reference: {error.digest}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button type="button" onClick={reset}>
              <RotateCcw className="h-4 w-4" aria-hidden />
              Try again
            </Button>
            <Link href="/analyze" className={buttonVariants({ variant: "outline" })}>
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
