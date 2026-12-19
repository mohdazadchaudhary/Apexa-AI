import { config } from "@/lib/config";

import { normaliseSkills } from "./normalise-skills";
import type { ParsedResume, SkillCategory } from "./schema";

/** No LLM: section regexes, synonym-table skills, month parsing. Never throws. */

const CATEGORY_HINTS: Record<string, SkillCategory> = {
  html: "frontend",
  css: "frontend",
  javascript: "frontend",
  typescript: "frontend",
  react: "frontend",
  "next.js": "frontend",
  tailwind: "frontend",
  "node.js": "backend",
  java: "backend",
  sql: "backend",
  rest: "backend",
  "spring boot": "backend",
  redis: "backend",
  kafka: "backend",
  kotlin: "mobile",
  "android sdk": "mobile",
  "jetpack compose": "mobile",
  flutter: "mobile",
  dart: "mobile",
  python: "data",
  pandas: "data",
  numpy: "data",
  statistics: "data",
  excel: "data",
  "power bi": "data",
  tableau: "data",
  "machine learning": "ai",
  pytorch: "ai",
  tensorflow: "ai",
  linux: "devops",
  docker: "devops",
  kubernetes: "devops",
  terraform: "devops",
  aws: "devops",
  "ci/cd": "devops",
  git: "devops",
  figma: "design",
  wireframing: "design",
  "user research": "design",
  prototyping: "design",
};

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function monthIndex(month: string | undefined, year: number): number | null {
  if (!Number.isFinite(year)) return null;
  const monthNumber = month ? MONTHS[month.slice(0, 3).toLowerCase()] : undefined;
  return year * 12 + (monthNumber ?? 0);
}

function monthsBetween(start: string, end: string): number {
  const range =
    /(?:([A-Za-z]{3,9})\.?\s+)?(\d{4})\s*(?:-|–|to)\s*(?:([A-Za-z]{3,9})\.?\s+)?(\d{4}|present|current|now)/i.exec(
      `${start} - ${end}`
    );
  if (!range) return 0;
  const from = monthIndex(range[1], Number(range[2]));
  const isPresent = /present|current|now/i.test(range[4] ?? "");
  const now = new Date();
  const to = isPresent ? now.getFullYear() * 12 + now.getMonth() : monthIndex(range[3], Number(range[4]));
  if (from === null || to === null || to < from) return 0;
  return to - from;
}

function findSkills(text: string): ParsedResume["skills"] {
  const lower = text.toLowerCase();
  const known = new Set<string>([
    ...Object.keys(config.synonyms),
    ...config.roles.flatMap((role) => [...role.must_skills, ...role.good_skills]),
  ]);
  const found: ParsedResume["skills"] = [];
  for (const skill of known) {
    const aliases = config.synonyms[skill] ?? [];
    const needles = [skill, ...aliases].map((needle) => needle.toLowerCase());
    const matched = needles.some((needle) =>
      new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}([^a-z0-9]|$)`, "i").test(lower)
    );
    if (matched) {
      found.push({
        name: skill,
        category: CATEGORY_HINTS[skill.toLowerCase()] ?? "other",
      });
    }
  }
  return normaliseSkills(found);
}

function sectionLines(text: string, heading: RegExp): string[] {
  const lines = text.split("\n");
  const start = lines.findIndex((line) => heading.test(line.trim()));
  if (start === -1) return [];
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) =>
    /^(experience|education|skills|projects|certifications|achievements)\b/i.test(line.trim())
  );
  return rest
    .slice(0, end === -1 ? undefined : end)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

export function fallbackParse(text: string): ParsedResume {
  const college = text
    .split("\n")
    .find((line) => /college|university|institute/i.test(line))
    ?.trim()
    .slice(0, 120);

  const cgpaMatch =
    /(?:cgpa|gpa)\s*[:\-]?\s*(\d{1,2}(?:\.\d{1,2})?)/i.exec(text) ??
    /(\d{1,2}\.\d{1,2})\s*(?:cgpa|gpa)/i.exec(text);
  const cgpa = cgpaMatch ? Number(cgpaMatch[1]) : null;

  const experience: ParsedResume["experience"] = [];
  const dateRange =
    /(?:[A-Za-z]{3,9}\.?\s+)?\d{4}\s*(?:-|–|to)\s*(?:(?:[A-Za-z]{3,9}\.?\s+)?\d{4}|present|current|now)/gi;
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    const matches = line.match(dateRange);
    if (!matches) return;
    for (const match of matches) {
      const [start, end] = match.split(/\s*(?:-|–|to)\s*/);
      if (!start || !end) continue;
      const months = monthsBetween(start, end);
      if (months <= 0) continue;
      const title = line.replace(dateRange, "").replace(/[|\s]+$/, "").trim();
      experience.push({
        title: title || lines[index - 1]?.trim() || "Experience",
        months,
        bullets: [],
      });
    }
  });

  const education = lines
    .filter((line) => /\b(B\.?Tech|B\.?E\.|B\.?Sc|M\.?Tech|MCA|BCA|Bachelor|Master|Diploma)\b/.test(line))
    .slice(0, 5)
    .map((line) => ({ degree: line.trim().slice(0, 120) }));

  const links: ParsedResume["links"] = {};
  const github = /github\.com\/[A-Za-z0-9-_.]+/i.exec(text)?.[0];
  if (github) links.github = `https://${github}`;
  const linkedin = /linkedin\.com\/[A-Za-z0-9/_-]+/i.exec(text)?.[0];
  if (linkedin) links.linkedin = `https://${linkedin}`;
  const figma = /figma\.com\/[A-Za-z0-9/_-]+/i.exec(text)?.[0];
  if (figma) links.figma = `https://${figma}`;

  return {
    college,
    cgpa,
    skills: findSkills(text),
    experience,
    projects: [],
    education,
    certifications: sectionLines(text, /^certifications?/i).slice(0, 5),
    links,
  };
}
