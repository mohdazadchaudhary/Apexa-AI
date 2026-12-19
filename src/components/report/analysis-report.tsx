"use client";

import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Code2,
  FolderGit2,
  GitCommitHorizontal,
  Info,
  Layers,
  Lightbulb,
  PlusCircle,
  Sparkles,
  Star,
  Target,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalysisReport } from "@/lib/report";
import { cn } from "@/lib/utils";

const PALETTE = ["var(--primary)", "var(--info)", "var(--success)", "var(--warning)", "var(--muted-foreground)"];

function getScoreTier(score: number): {
  label: string;
  variant: "success" | "warning" | "destructive";
  color: string;
} {
  if (score >= 75) return { label: "Strong Fit", variant: "success", color: "var(--success)" };
  if (score >= 50) return { label: "Moderate Fit", variant: "warning", color: "var(--warning)" };
  return { label: "Needs Work", variant: "destructive", color: "var(--destructive)" };
}

function ChartCard({
  title,
  description,
  children,
  table,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  table: React.ReactNode;
}) {
  return (
    <Card className="report-section overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {children}
        <details className="mt-3 border-t border-border pt-2.5">
          <summary className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
            View data table
          </summary>
          <div className="overflow-x-auto">{table}</div>
        </details>
      </CardContent>
    </Card>
  );
}

function SimpleTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="mt-2 w-full text-left text-xs">
      <thead>
        <tr>
          {head.map((cell) => (
            <th key={cell} className="border-b border-border py-1.5 pr-3 font-semibold text-muted-foreground">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index} className="border-b border-border/60 last:border-0">
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="py-1.5 pr-3 text-foreground">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ScoreGauge({ score, fill }: { score: number; fill: string }) {
  return (
    <div className="relative h-36 w-52 shrink-0" aria-label={`Profile fit score: ${score} out of 100`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="74%"
          outerRadius="100%"
          data={[{ name: "Profile fit", value: score }]}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={8} fill={fill} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <span className="font-mono text-4xl font-bold tabular-nums text-foreground">{score}</span>
        <span className="font-mono text-sm text-muted-foreground">/100</span>
      </div>
    </div>
  );
}

const RESULT_META = {
  meets: {
    Icon: CheckCircle2,
    label: "Meets",
    className: "border-success/30 bg-success/10 text-success",
  },
  close: {
    Icon: AlertTriangle,
    label: "Close",
    className: "border-warning/30 bg-warning/10 text-warning",
  },
  fails: {
    Icon: XCircle,
    label: "Fails",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
} as const;

const FACTOR_LABEL = {
  salary: "Salary",
  location: "Location",
  hours: "Hours",
  workload: "Workload",
} as const;

const COMPONENT_LABEL: Record<string, string> = {
  skills: "Skills",
  projects: "Projects",
  experience: "Experience",
  keywords: "Keywords",
  college: "Education",
  platform: "Platform",
};

function Chips({ items, variant }: { items: string[]; variant: "good" | "must" | "warn" }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted-foreground">None</p>;
  }

  const config = {
    good: {
      Icon: CheckCircle2,
      classes: "border-success/30 bg-success/10 text-success",
    },
    must: {
      Icon: XCircle,
      classes: "border-destructive/30 bg-destructive/10 text-destructive",
    },
    warn: {
      Icon: AlertTriangle,
      classes: "border-warning/30 bg-warning/10 text-warning",
    },
  }[variant];

  const Icon = config.Icon;

  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
            config.classes
          )}
        >
          <Icon className="h-3 w-3 shrink-0" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function AnalysisReport({ report }: { report: AnalysisReport }) {
  const tier = getScoreTier(report.profileFit);

  const donutData = Object.entries(report.components)
    .filter(([component]) => (report.weightsUsed[component as keyof typeof report.weightsUsed] ?? 0) > 0)
    .map(([component, value]) => ({
      name: COMPONENT_LABEL[component] ?? component,
      value:
        Math.round(
          (value ?? 0) * report.weightsUsed[component as keyof typeof report.weightsUsed] * 10
        ) / 10,
      raw: Math.round(value ?? 0),
    }));

  const radarData = report.skillCategories.map((entry) => ({
    category: entry.category,
    score: entry.score,
  }));

  const keywordData = [
    { name: "Matched", count: report.matchedKeywords.length },
    { name: "Missing", count: report.missingKeywords.length },
  ];

  const suggestions = report.suggestions;

  return (
    <div className="space-y-8">
      {report.fallbackUsed && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            Basic rule-based parsing was used for this resume, so some nuanced details may be
            missing.
          </span>
        </div>
      )}

      {/* Overview Hero Card */}
      <Card aria-labelledby="overview" className="report-section">
        <CardContent className="flex flex-col items-start gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <ScoreGauge score={report.profileFit} fill={tier.color} />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="overview" className="text-lg font-bold tracking-tight text-foreground">
                  Overall Profile Fit
                </h2>
                <Badge variant={tier.variant}>{tier.label}</Badge>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Your resume covers <span className="font-semibold text-foreground">{report.profileFit}%</span>{" "}
                of the weighted profile for <span className="font-semibold text-foreground">{report.roleTitle}</span>.
                Every point comes from a transparent formula — nothing is an AI guess.
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2.5 sm:w-auto sm:grid-cols-3">
            {donutData.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-border bg-background px-3 py-2 text-left"
              >
                <p className="text-[11px] font-medium text-muted-foreground">{item.name}</p>
                <p className="font-mono text-sm font-bold tabular-nums text-foreground">
                  {item.raw}%
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Skill Match */}
      <section aria-labelledby="skills" className="report-section space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" aria-hidden />
          <h2 id="skills" className="text-lg font-bold tracking-tight text-foreground">
            Skill Match
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Matched skills</CardTitle>
                <Badge variant="success" className="font-mono">
                  {report.matchedSkills.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Chips items={report.matchedSkills} variant="good" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Missing must-have</CardTitle>
                <Badge variant="destructive" className="font-mono">
                  {report.missingMustSkills.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Chips items={report.missingMustSkills} variant="must" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Missing good-to-have</CardTitle>
                <Badge variant="warning" className="font-mono">
                  {report.missingGoodSkills.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <Chips items={report.missingGoodSkills} variant="warn" />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Charts Row */}
      <section aria-labelledby="charts" className="grid gap-5 md:grid-cols-2">
        <h2 id="charts" className="sr-only">
          Score and skill breakdown charts
        </h2>
        <ChartCard
          title="Skill categories"
          description="Coverage across key technical domains for this role."
          table={
            <SimpleTable
              head={["Category", "Score"]}
              rows={radarData.map((entry) => [entry.category, `${entry.score}%`])}
            />
          }
        >
          <div className="h-60">
            {radarData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No skill categories detected.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Radar
                    dataKey="score"
                    stroke="var(--primary)"
                    fill="var(--primary)"
                    fillOpacity={0.22}
                    strokeWidth={2}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="What drives your score"
          description="Weighted point contribution from each evaluation pillar."
          table={
            <SimpleTable
              head={["Component", "Points"]}
              rows={donutData.map((entry) => [entry.name, entry.value])}
            />
          }
        >
          <div className="h-60 flex flex-col sm:flex-row items-center gap-4">
            <div className="h-48 w-full sm:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="55%"
                    outerRadius="85%"
                    paddingAngle={2}
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full sm:w-1/2 space-y-1.5 text-xs">
              {donutData.map((entry, index) => (
                <li key={entry.name} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTE[index % PALETTE.length] }}
                      aria-hidden
                    />
                    {entry.name}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    {entry.value} pts
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>
      </section>

      {/* Keywords */}
      <section aria-labelledby="keywords" className="report-section space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" aria-hidden />
          <h2 id="keywords" className="text-lg font-bold tracking-tight text-foreground">
            Role keywords
          </h2>
        </div>
        <ChartCard
          title="Matched vs missing keywords"
          description="Role-specific terms employers commonly scan for. Keyword coverage is a relevance signal, not a guarantee of passing any ATS."
          table={
            <SimpleTable
              head={["Keyword", "Status"]}
              rows={[
                ...report.matchedKeywords.map((keyword) => [keyword, "Matched"]),
                ...report.missingKeywords.map((keyword) => [keyword, "Missing"]),
              ]}
            />
          }
        >
          <div className="grid gap-6 md:grid-cols-12 items-center">
            <div className="h-44 md:col-span-5">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={keywordData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} width={28} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={56}>
                    {keywordData.map((entry, index) => (
                      <Cell key={entry.name} fill={index === 0 ? "var(--success)" : "var(--destructive)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-4 md:col-span-7">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Missing keywords ({report.missingKeywords.length})
                </p>
                <Chips items={report.missingKeywords} variant="must" />
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Matched keywords ({report.matchedKeywords.length})
                </p>
                <Chips items={report.matchedKeywords} variant="good" />
              </div>
            </div>
          </div>
        </ChartCard>
      </section>

      {/* Platform Evidence */}
      {report.platform?.github && (
        <section aria-labelledby="platform" className="report-section space-y-3">
          <div className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-primary" aria-hidden />
            <h2 id="platform" className="text-lg font-bold tracking-tight text-foreground">
              Platform Evidence (GitHub)
            </h2>
          </div>
          <Card>
            <CardContent className="p-5">
              {report.platform.github.error ? (
                <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden />
                  <p>
                    GitHub could not be checked ({report.platform.github.error}) — platform weight
                    was redistributed fairly, so nothing was lost.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    {
                      label: "Public Repos",
                      value: report.platform.github.repos,
                      Icon: FolderGit2,
                    },
                    {
                      label: "Total Stars",
                      value: report.platform.github.stars,
                      Icon: Star,
                    },
                    {
                      label: "Commits (90d)",
                      value: report.platform.github.recentCommits90d,
                      Icon: GitCommitHorizontal,
                    },
                    {
                      label: "Role-relevant Repos",
                      value: report.platform.github.relevantRepos,
                      Icon: Award,
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-border bg-background/60 p-3.5"
                    >
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <stat.Icon className="h-3.5 w-3.5 text-primary" aria-hidden />
                        <span>{stat.label}</span>
                      </div>
                      <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-foreground">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* Suggestions */}
      <section aria-labelledby="suggestions" className="report-section space-y-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" aria-hidden />
          <h2 id="suggestions" className="text-lg font-bold tracking-tight text-foreground">
            How to Improve
          </h2>
        </div>

        {report.suggestionsUnavailable || !suggestions ? (
          <Card>
            <CardContent className="flex items-center gap-2.5 p-5 text-sm text-muted-foreground">
              <Info className="h-4 w-4 shrink-0" aria-hidden />
              <span>Suggestions are unavailable right now — your deterministic scores above are complete.</span>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {suggestions.quick_wins.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Sparkles className="h-4 w-4 text-primary" aria-hidden />
                    Quick wins
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-foreground">
                    {suggestions.quick_wins.map((win) => (
                      <li key={win} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                        <span>{win}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {suggestions.bullet_rewrites.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Rewritten resume bullets</CardTitle>
                  <CardDescription>
                    Grounded strictly in facts already present in your resume.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {suggestions.bullet_rewrites.map((rewrite, index) => (
                    <div
                      key={index}
                      className="grid gap-3 rounded-xl border border-border bg-background/50 p-4 md:grid-cols-2"
                    >
                      <div className="space-y-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Original
                        </span>
                        <p className="text-sm text-muted-foreground line-through">
                          {rewrite.original}
                        </p>
                      </div>
                      <div className="space-y-1 border-t border-border pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-success">
                          Improved
                        </span>
                        <p className="text-sm font-medium text-foreground">{rewrite.improved}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {suggestions.sections_to_add.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <PlusCircle className="h-4 w-4 text-primary" aria-hidden />
                      Sections to add
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-sm text-foreground">
                      {suggestions.sections_to_add.map((section) => (
                        <li key={section} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" aria-hidden />
                          <span>{section}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {suggestions.skill_gaps_to_learn.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Skills worth learning</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2.5 text-sm">
                      {suggestions.skill_gaps_to_learn.map((gap) => (
                        <li key={gap.skill} className="rounded-lg border border-border bg-background/50 p-2.5">
                          <p className="font-semibold text-foreground">{gap.skill}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{gap.why}</p>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Top 3 Roles */}
      <section aria-labelledby="top-roles" className="report-section space-y-4">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" aria-hidden />
          <h2 id="top-roles" className="text-lg font-bold tracking-tight text-foreground">
            Top 3 Best-Fit Roles
          </h2>
        </div>

        <div className="space-y-3">
          {report.topRoles.map((role, index) => (
            <Card key={role.roleId} className={cn(role.excluded && "border-destructive/30 bg-destructive/5")}>
              <CardContent className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent font-mono text-xs font-bold text-primary">
                      #{index + 1}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-foreground">{role.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {role.profileFit}% profile fit
                        {role.preferenceFit !== null ? ` · ${role.preferenceFit}% preference fit` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={role.profileFit >= 75 ? "success" : "default"} className="font-mono">
                      {role.profileFit}% fit
                    </Badge>
                  </div>
                </div>

                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full origin-left rounded-full bg-primary transition-transform duration-[var(--motion-standard)] ease-[var(--motion-ease-standard)]"
                    style={{ transform: `scaleX(${role.profileFit / 100})` }}
                  />
                </div>

                {role.excluded && (
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-destructive">
                    <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {role.note ?? "Doesn't meet your must-have requirements."}
                  </p>
                )}

                {role.preferenceChecks.length === 0 ? (
                  <p className="mt-2.5 text-xs text-muted-foreground">
                    No minimum requirements set.
                  </p>
                ) : (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {role.preferenceChecks.map((check) => {
                      const meta = RESULT_META[check.result];
                      return (
                        <li
                          key={check.factor}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                            meta.className
                          )}
                        >
                          <meta.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                          <span>
                            {FACTOR_LABEL[check.factor]}: {meta.label}
                            {check.must ? " (must-have)" : ""}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <ChartCard
          title="Role comparison chart"
          table={
            <SimpleTable
              head={["Role", "Profile fit", "Preference fit", "Ranking"]}
              rows={report.topRoles.map((role) => [
                role.title,
                `${role.profileFit}%`,
                role.preferenceFit !== null ? `${role.preferenceFit}%` : "-",
                role.rankingScore,
              ])}
            />
          }
        >
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.topRoles.map((role) => ({ name: role.title, fit: role.profileFit }))}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
                <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 11, fill: "var(--foreground)" }} />
                <Tooltip />
                <Bar dataKey="fit" fill="var(--primary)" radius={[0, 6, 6, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>
    </div>
  );
}
