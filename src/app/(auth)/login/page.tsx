import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { createClient } from "@/lib/supabase/server";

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

  // Already signed in? Skip the form and go straight to the profile.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile");
  }

  const googleEnabled = await isGoogleEnabled();
  const needsConfirmation = error ? /confirm/i.test(error) : false;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <LoginForm
        error={error}
        message={message}
        next={next}
        googleEnabled={googleEnabled}
        needsConfirmation={needsConfirmation}
      />
    </main>
  );
}
