import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  Award,
  Clock,
  FileText,
  LogOut,
  Plus,
  ShieldCheck,
  User,
} from "lucide-react";

import { signOut } from "@/app/actions/auth";
import { ProfileEditor } from "@/components/profile/profile-editor";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getRole } from "@/lib/config";
import { getCurrentUser } from "@/lib/supabase/auth";
import { listAnalyses } from "@/lib/supabase/repositories/analyses";
import { getProfile } from "@/lib/supabase/repositories/platform";
import type { ProfileRow } from "@/lib/supabase/types";

export default async function ProfilePage() {
  const { supabase, user } = await getCurrentUser();

  if (!user) redirect("/login");

  // The two reads are independent: run them together instead of paying two round trips.
  const [rows, profileResult] = await Promise.all([
    listAnalyses(supabase, user.id),
    // Profiles table may not be migrated yet - fall back to the email name.
    getProfile(supabase, user.id).catch<ProfileRow | null>(() => null),
  ]);
  const profile = profileResult;
  const completedScores = rows
    .map((row) => (row.scores as { profileFit?: number } | null)?.profileFit)
    .filter((score): score is number => typeof score === "number");

  const averageScore =
    completedScores.length > 0
      ? Math.round(completedScores.reduce((sum, s) => sum + s, 0) / completedScores.length)
      : null;

  const email = user.email ?? "Unknown";
  const initial = email.charAt(0).toUpperCase();
  const joinedDate = user.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, {
        month: "short",
        year: "numeric",
      })
    : "—";
  const emailVerified = Boolean(user.email_confirmed_at);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-6 sm:px-6 sm:py-10">
      {/* Profile Header Card */}
      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- user-provided remote avatar
                <img
                  src={profile.avatar_url}
                  alt="Your profile photo"
                  className="h-16 w-16 shrink-0 rounded-2xl border border-border object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
                  {initial}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {profile?.full_name ?? email.split("@")[0]}
                </h1>
                <p className="truncate text-sm text-muted-foreground">
                  {profile?.headline ? `${profile.headline} · ` : ""}
                  {email}
                </p>
              </div>
            </div>

            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="h-4 w-4" aria-hidden />
                Sign out
              </Button>
            </form>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <User className="h-3.5 w-3.5 text-primary" aria-hidden />
                <span>Account status</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">Active</p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden />
                <span>Email verification</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">
                {emailVerified ? "Verified" : "Pending"}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-info" aria-hidden />
                <span>Member since</span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-foreground">{joinedDate}</p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Award className="h-3.5 w-3.5 text-warning" aria-hidden />
                <span>Average fit score</span>
              </div>
              <p className="mt-1.5 font-mono text-sm font-bold text-foreground">
                {averageScore !== null ? `${averageScore}/100` : "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account settings */}
        <Card className="lg:col-span-12">
          <CardHeader>
            <CardTitle>Your profile</CardTitle>
            <CardDescription>
              Photo, contacts and social links. Import them straight from your resume.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileEditor
              email={email}
              avatarUrl={profile?.avatar_url ?? null}
              initial={{
                fullName: profile?.full_name ?? "",
                headline: profile?.headline ?? "",
                phone: profile?.phone ?? "",
                location: profile?.location ?? "",
                linkedinUrl: profile?.linkedin_url ?? "",
                githubUrl: profile?.github_url ?? "",
                stackoverflowUrl: profile?.stackoverflow_url ?? "",
                instagramUrl: profile?.instagram_url ?? "",
                xUrl: profile?.x_url ?? "",
                websiteUrl: profile?.website_url ?? "",
              }}
            />
          </CardContent>
        </Card>

        {/* Privacy & Data */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Privacy & Data</CardTitle>
            <CardDescription>
              How Apexa protects your resume and personal information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="rounded-xl border border-border bg-background/60 p-3.5">
              <p className="font-medium text-foreground">Row-level isolation</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Only your authenticated session can read or delete your analyses and uploaded files.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-background/60 p-3.5">
              <p className="font-medium text-foreground">Automatic PII redaction</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Name, email, and phone are removed before any external AI call.
              </p>
            </div>
            <div className="pt-1">
              <Link href="/history" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Manage saved analyses
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent Analyses */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Recent Analyses</CardTitle>
              <CardDescription className="mt-1">
                Your latest resume evaluations ({rows.length} total).
              </CardDescription>
            </div>
            <Link href="/history" className="text-xs font-semibold text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-8 text-center">
                <FileText className="h-6 w-6 text-muted-foreground" aria-hidden />
                <p className="text-sm text-muted-foreground">No analyses recorded yet.</p>
                <Link href="/analyze" className={buttonVariants({ size: "sm" })}>
                  <Plus className="h-4 w-4" aria-hidden />
                  Analyze a resume
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {rows.slice(0, 4).map((row) => {
                  const roleTitle = getRole(row.target_role_id)?.title ?? row.target_role_id;
                  const score =
                    (row.scores as { profileFit?: number } | null)?.profileFit ?? null;
                  return (
                    <Link
                      key={row.id}
                      href={`/analyses/${row.id}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-background/50 p-3.5 transition-colors hover:border-stone-300 hover:bg-secondary/40"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                          <FileText className="h-4 w-4" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {roleTitle}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(row.created_at).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        {score !== null ? (
                          <Badge variant="default" className="font-mono">
                            {score}/100
                          </Badge>
                        ) : (
                          <Badge variant="secondary">{row.status}</Badge>
                        )}
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground" aria-hidden />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
