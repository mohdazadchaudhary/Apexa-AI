import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { DeveloperCredit } from "@/components/layout/developer-credit";
import { ApexaMark } from "@/components/layout/logo";
import { OrgContact } from "@/components/layout/org-contact";

export function AppFooter() {
  return (
    <footer className="no-print mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <ApexaMark className="h-5 w-5" />
          <span className="font-semibold text-foreground">Apexa</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden />
            Deterministic scoring & privacy-first parsing
          </span>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-medium text-muted-foreground">
          <Link href="/analyze" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            Analyze
          </Link>
          <Link href="/improve" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            Improve
          </Link>
          <Link href="/builder" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            Builder
          </Link>
          <Link href="/templates" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            Templates
          </Link>
          <Link href="/about" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            About
          </Link>
          <Link href="/contact" className="inline-flex min-h-6 items-center py-1 hover:text-foreground transition-colors">
            Contact
          </Link>
        </nav>
        </div>

        <div className="mt-4 flex flex-col items-center gap-2 border-t border-border pt-4 text-center text-xs text-muted-foreground">
          <OrgContact className="justify-center" />
          <DeveloperCredit />
        </div>
      </div>
    </footer>
  );
}
