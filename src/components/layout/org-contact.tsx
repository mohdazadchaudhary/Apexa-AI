import { Mail, Phone } from "lucide-react";

import { ORG_CONTACT } from "@/config/contact";

export function OrgContact({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
      <a
        href={`mailto:${ORG_CONTACT.email}`}
        className="inline-flex min-h-6 items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {ORG_CONTACT.email}
      </a>
      <a
        href={ORG_CONTACT.phoneHref}
        className="inline-flex min-h-6 items-center gap-1.5 rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden />
        {ORG_CONTACT.phoneDisplay}
      </a>
    </div>
  );
}
