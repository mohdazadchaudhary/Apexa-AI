import Link from "next/link";
import { KeyRound, Mail } from "lucide-react";

import { requestPasswordReset } from "@/app/actions/auth";
import { DeveloperCredit } from "@/components/layout/developer-credit";
import { Logo } from "@/components/layout/logo";
import { OrgContact } from "@/components/layout/org-contact";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const { error, message } = await searchParams;

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
          <Logo />
        </div>
      </header>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-7 shadow-[var(--surface-shadow)] sm:p-8">
          <div className="space-y-2 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <KeyRound className="h-6 w-6" aria-hidden />
            </span>
            <h1 className="text-2xl font-bold tracking-tight">Forgot your password?</h1>
            <p className="text-sm text-muted-foreground">
              Enter your account email and we will send you a reset link.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
              {error}
            </div>
          )}
          {message && (
            <div role="status" className="rounded-xl border border-success/30 bg-success/10 px-3.5 py-3 text-sm text-success">
              {message}
            </div>
          )}

          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="pl-10"
                />
              </div>
            </div>
            <SubmitButton formAction={requestPasswordReset} pendingLabel="Sending..." className="w-full">
              Send reset link
            </SubmitButton>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Remembered it?{" "}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
      <footer className="flex flex-col items-center gap-2 border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        <OrgContact className="justify-center" />
        <DeveloperCredit />
      </footer>
    </main>
  );
}
