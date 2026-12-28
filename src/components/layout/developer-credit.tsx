const DEVELOPER_URL = "https://www.linkedin.com/in/mohdazadchaudhary5/";

export function DeveloperCredit({ className = "" }: { className?: string }) {
  return (
    <a
      href={DEVELOPER_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Developed by © Mohd Azad Chaudhary on LinkedIn (opens in a new tab)"
      className={`inline-flex min-h-6 cursor-pointer items-center justify-center gap-1.5 rounded-sm text-center font-medium transition-colors duration-[var(--motion-fast)] hover:text-linkedin ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-3.5 w-3.5 shrink-0"
      >
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.32 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.11 20.45H3.53V9h3.58v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
      </svg>
      Developed by © Mohd Azad Chaudhary
    </a>
  );
}
