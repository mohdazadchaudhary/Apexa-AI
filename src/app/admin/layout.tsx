import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LayoutDashboard, Settings, ShieldCheck, Users, FileStack } from "lucide-react";

import { AppFooter } from "@/components/layout/app-footer";
import { getAdminSession } from "@/lib/admin/guard";

const LINKS = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", Icon: Users },
  { href: "/admin/templates", label: "Templates", Icon: FileStack },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect("/analyze");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#admin-content" className="skip-link">
        Skip to content
      </a>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden />
            Apexa Admin
          </div>
          <Link href="/analyze" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to app
          </Link>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row">
        <aside className="md:w-48 md:shrink-0">
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto md:flex-col">
            {LINKS.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <main id="admin-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
      <AppFooter />
    </div>
  );
}
