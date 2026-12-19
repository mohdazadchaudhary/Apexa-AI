"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, Lock, Sparkles } from "lucide-react";
import { resendConfirmation, signIn, signInWithGoogle, signUp } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

async function isGoogleEnabled(): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  try {
    const response = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return false;
    const data = (await response.json()) as { external?: { google?: boolean } };
    return Boolean(data.external?.google);
  } catch {
    return false;
  }
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const { error, message, next } = await searchParams;
  const googleEnabled = await isGoogleEnabled();
  const needsConfirmation = error ? /confirm/i.test(error) : false;

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-6 rounded-2xl border border-orange-100 bg-white p-8 shadow-xl"
      >
        <div className="space-y-1 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center mx-auto mb-2 shadow-lg shadow-orange-200">
            <Sparkles className="h-6 w-6 text-white" aria-hidden />
          </div>
          <Link href="/" className="text-2xl font-bold tracking-tight text-slate-800">
            Apexa
          </Link>
          <p className="text-muted-foreground text-sm">Welcome back</p>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="text-sm text-red-600 flex items-center gap-2"
          >
            <Mail className="h-4 w-4" aria-hidden /> {error}
          </motion.p>
        )}
        {message && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            role="status"
            className="text-sm text-green-600 flex items-center gap-2"
          >
            <Mail className="h-4 w-4" aria-hidden /> {message}
          </motion.p>
        )}

        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
          noValidate
        >
          {next && <input type="hidden" name="next" value={next} />}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-slate-700">
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden />
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className="pl-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-slate-700">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden />
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                minLength={6}
                required
                className="pl-10 border-slate-200 focus:border-orange-500 focus:ring-orange-500"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button className="flex-1 bg-orange-600 hover:bg-orange-700" formAction={signIn}>
              Sign in
            </Button>
            <Button className="flex-1" variant="outline" formAction={signUp}>
              Create account
            </Button>
          </div>
          {needsConfirmation && (
            <Button className="w-full" variant="outline" formAction={resendConfirmation}>
              Resend confirmation email
            </Button>
          )}
        </motion.form>

        {googleEnabled && (
          <>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white text-slate-500 px-2">or</span>
              </div>
            </div>

            <form>
              <Button className="w-full" variant="outline" formAction={signInWithGoogle}>
                Continue with Google
              </Button>
            </form>
          </>
        )}
      </motion.div>
    </main>
  );
}
