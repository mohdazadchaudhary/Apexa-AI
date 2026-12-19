import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, LogOut } from "lucide-react";

import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <FileText className="h-5 w-5" aria-hidden />
            Apexa
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            <Link
              href="/analyze"
              className="hover:bg-accent rounded-md px-3 py-2 text-sm font-medium"
            >
              Analyze
            </Link>
            <form action={signOut}>
              <Button variant="ghost" size="sm" type="submit">
                <LogOut className="h-4 w-4" aria-hidden />
                Sign out
              </Button>
            </form>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
