"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  FileText,
  History,
  LogOut,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { signOut } from "@/app/actions/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useReducedMotionPreference } from "@/hooks/use-reduced-motion";
import { motionTokens } from "@/lib/motion/tokens";
import { motionTransitions } from "@/lib/motion/transitions";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/analyze", label: "Analyze" },
  { href: "/improve", label: "Improve" },
  { href: "/history", label: "History" },
  { href: "/builder", label: "Builder" },
  { href: "/templates", label: "Templates" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

interface AppHeaderProps {
  userEmail: string | null;
  isAdmin?: boolean;
}

export function AppHeader({ userEmail, isAdmin = false }: AppHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reducedMotion = useReducedMotionPreference();
  const menuRef = useRef<HTMLDivElement>(null);

  const displayName = userEmail ? userEmail.split("@")[0] : "Account";
  const initial = displayName.charAt(0).toUpperCase();

  const closeMenus = () => {
    setMobileOpen(false);
    setMenuOpen(false);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-border bg-card shadow-[var(--surface-shadow)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <FileText className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-lg">Apexa</span>
          </Link>

          <nav aria-label="Main" className="hidden xl:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-3 py-1.5 text-sm font-medium transition-colors duration-[var(--motion-fast)]",
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="app-nav-indicator"
                      className="absolute inset-x-3 -bottom-[1.125rem] h-0.5 rounded-full bg-primary"
                      transition={reducedMotion ? { duration: 0 } : motionTokens.spring.responsive}
                      aria-hidden
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          <Link
            href="/analyze"
            className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
          >
            <Plus className="h-4 w-4" aria-hidden />
            New analysis
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                {initial}
              </span>
              <span className="hidden sm:inline max-w-[120px] truncate">{displayName}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-muted-foreground transition-transform duration-[var(--motion-fast)]",
                  menuOpen && "rotate-180"
                )}
                aria-hidden
              />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  role="menu"
                  initial={reducedMotion ? false : { opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{
                    opacity: 0,
                    y: -2,
                    scale: 0.99,
                    transition: { duration: motionTokens.duration.fast },
                  }}
                  transition={motionTransitions.enter}
                  style={{ transformOrigin: "top right" }}
                  className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-[var(--surface-shadow)]"
                >
                  {userEmail && (
                    <div className="border-b border-border px-3 py-2 mb-1">
                      <p className="text-xs font-medium text-foreground truncate">{displayName}</p>
                      <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
                    </div>
                  )}
                  <Link
                    href="/history"
                    role="menuitem"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                  >
                    <History className="h-4 w-4 text-muted-foreground" aria-hidden />
                    Analysis history
                  </Link>
                  <Link
                    href="/profile"
                    role="menuitem"
                    onClick={closeMenus}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                  >
                    <Settings className="h-4 w-4 text-muted-foreground" aria-hidden />
                    Profile & settings
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      <Settings className="h-4 w-4 text-primary" aria-hidden />
                      Admin dashboard
                    </Link>
                  )}
                  {isAdmin && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={closeMenus}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
                    >
                      <ShieldCheck className="h-4 w-4 text-muted-foreground" aria-hidden />
                      Admin dashboard
                    </Link>
                  )}
                  <div className="my-1 border-t border-border" />
                  <form action={signOut}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" aria-hidden />
                      Sign out
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="xl:hidden"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={mobileOpen ? "close" : "menu"}
                initial={reducedMotion ? false : { opacity: 0, rotate: -35, scale: 0.88 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  rotate: 35,
                  scale: 0.88,
                  transition: { duration: motionTokens.duration.micro },
                }}
                transition={{
                  duration: motionTokens.duration.fast,
                  ease: motionTokens.ease.standard,
                }}
                className="flex"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" aria-hidden />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden />
                )}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: motionTokens.duration.fast } }}
            transition={motionTransitions.enter}
            className="overflow-hidden border-t border-border bg-card xl:hidden"
          >
            <div className="px-4 py-3">
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => {
                  const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMenus}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <div className="mt-2 pt-2 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-foreground"
                  >
                    <User className="h-4 w-4 text-muted-foreground" aria-hidden />
                    Profile
                  </Link>
                  <Link href="/analyze" className={buttonVariants({ size: "sm" })}>
                    <Plus className="h-4 w-4" aria-hidden />
                    New analysis
                  </Link>
                </div>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
