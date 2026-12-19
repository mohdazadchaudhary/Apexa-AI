import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-[var(--surface-shadow)] sm:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileQuestion className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            404
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you are looking for does not exist or has moved.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Go home
            </Link>
            <Link href="/analyze" className={buttonVariants()}>
              Analyze a resume
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
