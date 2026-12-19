import { redirect } from "next/navigation";

import { AppFooter } from "@/components/layout/app-footer";
import { AppHeader } from "@/components/layout/app-header";
import { isAdminEmail } from "@/lib/admin/guard";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <AppHeader userEmail={user.email ?? null} isAdmin={isAdminEmail(user.email)} />
      <div id="main-content" className="flex-1">
        {children}
      </div>
      <AppFooter />
    </div>
  );
}
