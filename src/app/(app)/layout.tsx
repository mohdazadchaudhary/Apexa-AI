import Link from "next/link";
import { redirect } from "next/navigation";
import {
  FileText,
  LogOut,
  User,
  Settings,
  Menu,
} from "lucide-react";

import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/analyze", label: "Analyze" },
  { href: "/builder", label: "Resume Builder" },
  { href: "/templates", label: "Templates" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <header className="no-print border-b border-slate-200/50 bg-white/70 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-orange-600">
            <FileText className="h-6 w-6" aria-hidden />
            <span className="text-xl">Apexa</span>
          </Link>

          <nav aria-label="Main" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-600 hover:text-orange-600 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/analyze"
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-slate-200 rounded-md hover:bg-accent hover:text-accent-foreground"
            >
              <User className="h-4 w-4 mr-2" aria-hidden />
              New Analysis
            </Link>
            <div className="relative group">
              <Button variant="ghost" size="sm" className="flex items-center gap-2">
                <User className="h-4 w-4" aria-hidden />
                {user?.email?.split("@")[0] ?? "User"}
                <Menu className="h-4 w-4" aria-hidden />
              </Button>
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-lg py-2 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-orange-50"
                >
                  <Settings className="h-4 w-4" aria-hidden />
                  Profile
                </Link>
                <form action={signOut}>
                  <Button variant="ghost" size="sm" type="submit" className="w-full text-left">
                    <LogOut className="h-4 w-4 mr-2" aria-hidden />
                    Sign out
                  </Button>
                </form>
              </div>
            </div>
          </div>

          <Menu className="md:hidden h-6 w-6 text-slate-600" aria-hidden />
        </div>
      </header>
      {children}
    </div>
  );
}
