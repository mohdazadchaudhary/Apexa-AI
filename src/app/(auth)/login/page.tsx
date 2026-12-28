import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { DeveloperCredit } from "@/components/layout/developer-credit";
import { OrgContact } from "@/components/layout/org-contact";
import { getCurrentUser } from "@/lib/supabase/auth";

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
  const { user } = await getCurrentUser();
  if (user) {
    redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/profile");
  }

  const googleEnabled = await isGoogleEnabled();
  const needsConfirmation = error ? /confirm/i.test(error) : false;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center justify-center p-4">
        <LoginForm
          error={error}
          message={message}
          next={next}
          googleEnabled={googleEnabled}
          needsConfirmation={needsConfirmation}
        />
      </main>
      <footer className="flex flex-col items-center gap-2 border-t border-border px-4 py-4 text-center text-xs text-muted-foreground">
        <OrgContact className="justify-center" />
        <DeveloperCredit />
      </footer>
    </div>
  );
}
