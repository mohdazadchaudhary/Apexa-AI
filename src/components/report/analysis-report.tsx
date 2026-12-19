"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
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

import type { AnalysisReport } from "@/lib/report";

const PALETTE = ["#f97316", "#0ea5e9", "#22c55e", "#a855f7", "#eab308", "#64748b"];

function ChartCard({
  title,
  children,
  table,
}: {
  title: string;
  children: React.ReactNode;
  table: React.ReactNode;
}) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border p-4"
    >
      <figcaption className="mb-2 text-sm font-semibold">{title}</figcaption>
      {children}
      <details className="mt-2">
        <summary className="text-muted-foreground cursor-pointer text-xs">Data table</summary>
        {table}
      </details>
    </motion.figure>
  );
}

function SimpleTable({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="mt-2 w-full text-left text-xs">
      <thead>
        <tr>
          {head.map((cell) => (
            <th key={cell} className="border-b py-1 pr-2 font-medium">
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            {row.map((cell, cellIndex) => (
              <td key={cellIndex} className="border-b py-1 pr-2">
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ScoreGauge({ score }: { score: number }) {
  return (
    <div className="relative h-40 w-56" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="72%"
          outerRadius="100%"
          data={[{ name: "Profile fit", value: score }]}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar dataKey="value" background cornerRadius={8} fill="#f97316" />
        </RadialBarChart>
      </ResponsiveContainer>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute inset-x-0 bottom-0 text-center"
      >
        <span className="text-5xl font-semibold tabular-nums">{score}</span>
        <span className="text-muted-foreground text-sm">/100</span>
      </motion.div>
    </div>
  );
}

const RESULT_META = {
  meets: { Icon: CheckCircle2, label: "Meets", className: "text-green-600" },
  close: { Icon: AlertTriangle, label: "Close", className: "text-amber-600" },
  fails: { Icon: XCircle, label: "Fails", className: "text-red-600" },
} as const;

const FACTOR_LABEL = {
  salary: "Salary",
  location: "Location",
  hours: "Hours",
  workload: "Workload",
} as const;

function Chips({ items, variant }: { items: string[]; variant: "good" | "must" | "warn" }) {
  if (items.length === 0) return <p className="text-muted-foreground text-sm">None</p>;
  const base = "rounded-full border px-2 py-0.5 text-xs";
  const styles = {
    good: "border-green-600/40 bg-green-600/10",
    must: "border-red-600/40 bg-red-600/10",
    warn: "border-amber-600/40 bg-amber-600/10",
  } as const;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className={`${base} ${styles[variant]}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export function AnalysisReport({ report }: { report: AnalysisReport }) {
  const donutData = Object.entries(report.components)
    .filter(([component]) => (report.weightsUsed[component as keyof typeof report.weightsUsed] ?? 0) > 0)
    .map(([component, value]) => ({
      name: component,
      value: Math.round(((value ?? 0) * report.weightsUsed[component as keyof typeof report.weightsUsed]) * 10) / 10,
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      {report.fallbackUsed && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-md border border-amber-600/40 bg-amber-600/10 p-3 text-sm"
        >
          Basic parsing was used for this resume, so some details may be missing.
        </motion.div>
      )}

      <section aria-labelledby="overview" className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <ScoreGauge score={report.profileFit} />
        <div className="space-y-1">
          <h2 id="overview" className="text-lg font-semibold tracking-tight">
            {report.roleTitle}
          </h2>
          <p className="text-muted-foreground max-w-md text-sm">
            Your resume covers {report.profileFit}% of the weighted profile for this role. Every
            point below comes from a visible formula - nothing is an AI guess.
          </p>
        </div>
      </section>

      <section aria-labelledby="skills" className="space-y-3">
        <h2 id="skills" className="text-lg font-semibold tracking-tight">
          Skill match
        </h2>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-3 sm:grid-cols-3"
        >
          <div className="rounded-lg border p-3">
            <h3 className="mb-2 text-sm font-medium">Matched</h3>
            <Chips items={report.matchedSkills} variant="good" />
          </div>
          <div className="rounded-lg border p-3">
            <h3 className="mb-2 text-sm font-medium">Missing must-have</h3>
            <Chips items={report.missingMustSkills} variant="must" />
          </div>
          <div className="rounded-lg border p-3">
            <h3 className="mb-2 text-sm font-medium">Missing good-to-have</h3>
            <Chips items={report.missingGoodSkills} variant="warn" />
          </div>
        </motion.div>
      </section>

      <section aria-labelledby="charts" className="grid gap-4 sm:grid-cols-2">
        <h2 id="charts" className="sr-only">
          Charts
        </h2>
        <ChartCard
          title="Where your skills are"
          table={
            <SimpleTable
              head={["Category", "Score"]}
              rows={radarData.map((entry) => [entry.category, entry.score])}
            />
          }
        >
          <div className="h-56">
            {radarData.length === 0 ? (
              <p className="text-muted-foreground text-sm">No skills detected.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <Radar dataKey="score" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="What drives your score"
          table={
            <SimpleTable
              head={["Component", "Points"]}
              rows={donutData.map((entry) => [entry.name, entry.value])}
            />
          }
        >
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={2}>
                  {donutData.map((entry, index) => (
                    <Cell key={entry.name} fill={PALETTE[index % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>

      <section aria-labelledby="keywords" className="space-y-3">
        <h2 id="keywords" className="text-lg font-semibold tracking-tight">
          Keywords (ATS)
        </h2>
        <ChartCard
          title="Matched vs missing"
          table={
            <SimpleTable
              head={["Keyword", "Status"]}
              rows={[
                ...report.matchedKeywords.map((keyword) => [keyword, "matched"]),
                ...report.missingKeywords.map((keyword) => [keyword, "missing"]),
              ]}
            />
          }
        >
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={keywordData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} width={24} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {keywordData.map((entry, index) => (
                    <Cell key={entry.name} fill={index === 0 ? "#22c55e" : "#ef4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2">
            <Chips items={report.missingKeywords} variant="must" />
          </div>
        </ChartCard>
      </section>

      {report.platform?.github && (
        <section aria-labelledby="platform" className="space-y-3">
          <h2 id="platform" className="text-lg font-semibold tracking-tight">
            Platform evidence
          </h2>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-lg border p-4 text-sm"
          >
            {report.platform.github.error ? (
              <p className="text-muted-foreground">
                GitHub could not be checked ({report.platform.github.error}) - platform weight was
                redistributed, nothing lost.
              </p>
            ) : (
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <li>Repos: {report.platform.github.repos}</li>
                <li>Stars: {report.platform.github.stars}</li>
                <li>Commits (90d): {report.platform.github.recentCommits90d}</li>
                <li>Role-relevant repos: {report.platform.github.relevantRepos}</li>
              </ul>
            )}
          </motion.div>
        </section>
      )}

      <section aria-labelledby="suggestions" className="space-y-3">
        <h2 id="suggestions" className="text-lg font-semibold tracking-tight">
          How to improve
        </h2>
        {report.suggestionsUnavailable || !suggestions ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-muted-foreground text-sm"
          >
            Suggestions are unavailable right now - your scores above are complete.
          </motion.p>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {suggestions.quick_wins.length > 0 && (
              <div className="rounded-lg border p-4">
                <h3 className="mb-2 text-sm font-semibold">Quick wins</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {suggestions.quick_wins.map((win) => (
                    <li key={win}>{win}</li>
                  ))}
                </ul>
              </div>
            )}

            {suggestions.bullet_rewrites.length > 0 && (
              <div className="rounded-lg border p-4">
                <h3 className="mb-2 text-sm font-semibold">Rewritten bullets</h3>
                <ul className="space-y-3 text-sm">
                  {suggestions.bullet_rewrites.map((rewrite, index) => (
                    <li key={index} className="space-y-1">
                      <p className="text-muted-foreground line-through">{rewrite.original}</p>
                      <p>{rewrite.improved}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {suggestions.sections_to_add.length > 0 && (
              <div className="rounded-lg border p-4">
                <h3 className="mb-2 text-sm font-semibold">Sections to add</h3>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {suggestions.sections_to_add.map((section) => (
                    <li key={section}>{section}</li>
                  ))}
                </ul>
              </div>
            )}

            {suggestions.skill_gaps_to_learn.length > 0 && (
              <div className="rounded-lg border p-4">
                <h3 className="mb-2 text-sm font-semibold">Skills worth learning</h3>
                <ul className="space-y-1 text-sm">
                  {suggestions.skill_gaps_to_learn.map((gap) => (
                    <li key={gap.skill}>
                      <span className="font-medium">{gap.skill}</span>
                      <span className="text-muted-foreground"> - {gap.why}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}
      </section>

      <section aria-labelledby="top-roles" className="space-y-3">
        <h2 id="top-roles" className="text-lg font-semibold tracking-tight">
          Top 3 roles for you
        </h2>
        <ChartCard
          title="Profile fit by role"
          table={
            <SimpleTable
              head={["Role", "Profile fit", "Preference fit", "Ranking"]}
              rows={report.topRoles.map((role) => [
                role.title,
                role.profileFit,
                role.preferenceFit ?? "-",
                role.rankingScore,
              ])}
            />
          }
        >
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={report.topRoles.map((role) => ({ name: role.title, fit: role.profileFit }))}
                layout="vertical"
                margin={{ left: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11 }} />
                <Bar dataKey="fit" fill="#f97316" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-2"
        >
          {report.topRoles.map((role) => (
            <div key={role.roleId} className="rounded-lg border p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-medium">{role.title}</h3>
                <p className="text-muted-foreground text-xs">
                  {role.profileFit}% profile fit
                  {role.preferenceFit !== null ? ` - ${role.preferenceFit}% preference fit` : ""}
                </p>
              </div>
              {role.excluded && (
                <p className="mt-1 text-xs text-red-600">{role.note ?? "Doesn't meet your must-haves."}</p>
              )}
              {role.preferenceChecks.length === 0 ? (
                <p className="text-muted-foreground mt-1 text-xs">No minimum requirements set.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {role.preferenceChecks.map((check) => {
                    const meta = RESULT_META[check.result];
                    return (
                      <li
                        key={check.factor}
                        className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${meta.className}`}
                      >
                        <meta.Icon className="h-3.5 w-3.5" aria-hidden />
                        {FACTOR_LABEL[check.factor]}: {meta.label}
                        {check.must ? " (must)" : ""}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </motion.div>
      </section>
    </motion.div>
  );
}
