"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Lock, Mail } from "lucide-react";

import { resendConfirmation, signIn, signInWithGoogle, signUp } from "@/app/actions/auth";
import { ApexaMark } from "@/components/layout/logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";

interface LoginFormProps {
  error?: string;
  message?: string;
  next?: string;
  googleEnabled: boolean;
  needsConfirmation: boolean;
}

export function LoginForm({
  error,
  message,
  next,
  googleEnabled,
  needsConfirmation,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [clientError, setClientError] = useState<string | null>(null);

  /** Signup-only checks; signin stays generic to avoid leaking anything. */
  function validate(event: React.FormEvent<HTMLFormElement>) {
    if (mode !== "signup") return;
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirmPassword") ?? "");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      event.preventDefault();
      setClientError("Use at least 8 characters, with a letter and a number.");
      return;
    }
    if (password !== confirm) {
      event.preventDefault();
      setClientError("Passwords do not match.");
      return;
    }
    setClientError(null);
  }

  return (
    <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-7 shadow-[var(--surface-shadow)] sm:p-8">
      <div className="space-y-2 text-center">
        <Link href="/" aria-label="Apexa home" className="mx-auto flex h-12 w-12 items-center justify-center">
          <ApexaMark className="h-12 w-12" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome to Apexa</h1>
        <p className="text-sm text-muted-foreground">
          Sign in or create an account to analyze your resume
        </p>
      </div>

      <div role="tablist" aria-label="Account" className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1">
        {(["signin", "signup"] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={mode === option}
            onClick={() => setMode(option)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              mode === option
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      )}

      {clientError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{clientError}</span>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-success/30 bg-success/10 px-3.5 py-3 text-sm text-success"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{message}</span>
        </div>
      )}

      <form className="space-y-4" onSubmit={validate} noValidate>
        {next && <input type="hidden" name="next" value={next} />}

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

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              placeholder={mode === "signin" ? "Your password" : "At least 8 characters"}
              minLength={mode === "signin" ? 6 : 8}
              required
              className="pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-2.5 rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          {mode === "signup" && (
            <p className="text-xs text-muted-foreground">
              At least 8 characters, with one letter and one number.
            </p>
          )}
          {mode === "signin" && (
            <p className="text-right text-xs">
              <Link href="/forgot-password" className="font-medium text-primary hover:underline">
                Forgot password?
              </Link>
            </p>
          )}
        </div>

        {mode === "signup" && (
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm password</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" aria-hidden />
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat your password"
                minLength={8}
                required
                className="pl-10"
              />
            </div>
          </div>
        )}

        <div className="pt-1">
          <SubmitButton
            className="w-full"
            formAction={mode === "signin" ? signIn : signUp}
            pendingLabel={mode === "signin" ? "Signing in..." : "Creating account..."}
          >
            {mode === "signin" ? "Sign in" : "Create account"}
          </SubmitButton>
        </div>

        {needsConfirmation && (
          <SubmitButton
            variant="secondary"
            formAction={resendConfirmation}
            pendingLabel="Sending..."
            className="w-full"
          >
            Resend confirmation email
          </SubmitButton>
        )}
      </form>

      {googleEnabled && (
        <>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2.5 font-medium text-muted-foreground">or</span>
            </div>
          </div>

          <form>
            <SubmitButton
              variant="outline"
              formAction={signInWithGoogle}
              pendingLabel="Opening Google..."
              className="w-full"
            >
              Continue with Google
            </SubmitButton>
          </form>
        </>
      )}
    </div>
  );
}
