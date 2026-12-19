import { redirect } from "next/navigation";

import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function AnalyzePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">New analysis</h1>
        <form action={signOut}>
          <Button variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </header>
      <p className="text-muted-foreground text-sm">
        Signed in as <span className="text-foreground font-medium">{user.email}</span>
      </p>
      <p className="text-muted-foreground text-sm">The analysis form arrives in C10.</p>
    </main>
  );
}
