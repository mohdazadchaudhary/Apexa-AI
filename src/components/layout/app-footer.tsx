import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";

export function AppFooter() {
  return (
    <footer className="no-print border-t border-border bg-card/60 mt-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary">
            <FileText className="h-3.5 w-3.5" aria-hidden />
          </span>
          <span className="font-semibold text-foreground">Apexa</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
            Deterministic scoring & privacy-first parsing
          </span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-5 text-xs font-medium text-muted-foreground">
          <Link href="/analyze" className="hover:text-foreground transition-colors">
            Analyze
          </Link>
          <Link href="/improve" className="hover:text-foreground transition-colors">
            Improve
          </Link>
          <Link href="/builder" className="hover:text-foreground transition-colors">
            Builder
          </Link>
          <Link href="/templates" className="hover:text-foreground transition-colors">
            Templates
          </Link>
          <Link href="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-foreground transition-colors">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
