import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Apexa AI brand logo (DESIGN.md): a peak shaped like the letter A in the warm
 * coral-orange-yellow gradient, crossed by a violet-indigo arrow, plus the
 * wordmark. The wordmark follows the current text colour (light/dark aware).
 */
export function ApexaMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("h-7 w-7", className)}
      role="img"
      aria-label="Apexa AI"
    >
      <defs>
        <linearGradient id="apexa-left" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F9706B" />
          <stop offset="100%" stopColor="#F9A03F" />
        </linearGradient>
        <linearGradient id="apexa-right" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9A03F" />
          <stop offset="100%" stopColor="#F6D53C" />
        </linearGradient>
        <linearGradient id="apexa-arrow" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#4F46E5" />
        </linearGradient>
      </defs>
      {/* A: left and right legs */}
      <path d="M30 10 L10 52" stroke="url(#apexa-left)" strokeWidth="11" strokeLinecap="round" fill="none" />
      <path d="M30 10 L48 48" stroke="url(#apexa-right)" strokeWidth="11" strokeLinecap="round" fill="none" />
      {/* arrow as the crossbar */}
      <path d="M8 46 L50 24" stroke="url(#apexa-arrow)" strokeWidth="9" strokeLinecap="round" fill="none" />
      <path d="M38 16 L52 22 L44 34 Z" fill="url(#apexa-arrow)" />
    </svg>
  );
}

export function Logo({
  className,
  showDescriptor = false,
}: {
  className?: string;
  showDescriptor?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Apexa AI home"
      className={cn("flex items-center gap-2.5 hover:opacity-90 transition-opacity", className)}
    >
      <ApexaMark />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-foreground">Apexa</span>
        {showDescriptor && (
          <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            AI Resume Analyser
          </span>
        )}
      </span>
    </Link>
  );
}
