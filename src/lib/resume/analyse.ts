import type { Role } from "@/lib/config/schemas";
import type { ParsedResume } from "@/lib/parse/schema";
import { scoreProfile, type Scores } from "@/lib/score";

import type { ResumeDraft } from "./schema";

/**
 * Maps a builder draft onto the same shapes the analysis pipeline scores,
 * so the builder can show the real profile-fit breakdown instead of a
 * separate, hand-rolled estimate.
 */

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

/** "Jan 2023", "January 2023", "2023-01", "01/2023" or "2023" -> absolute month index. */
export function monthIndex(value: string): number | null {
  const text = value.trim().toLowerCase();
  if (!text) return null;
  const yearMatch = /(\d{4})/.exec(text);
  if (!yearMatch) return null;
  const year = Number(yearMatch[1]);

  const numeric = /(\d{1,2})\s*[/-]\s*\d{4}/.exec(text);
  if (numeric) return year * 12 + Math.min(11, Math.max(0, Number(numeric[1]) - 1));

  const yearFirst = /(\d{4})\s*[-/]\s*(\d{1,2})\b/.exec(text);
  if (yearFirst) return year * 12 + Math.min(11, Math.max(0, Number(yearFirst[2]) - 1));

  const word = /[a-z]{3,}/.exec(text)?.[0]?.slice(0, 3);
  const month = word ? MONTHS.indexOf(word) : -1;
  return year * 12 + (month >= 0 ? month : 0);
}

export function monthsBetween(
  start: string,
  end: string,
  current: boolean,
  now: Date
): number {
  const from = monthIndex(start);
  const to = current ? now.getFullYear() * 12 + now.getMonth() : monthIndex(end);
  if (from === null || to === null || to <= from) return 0;
  return to - from;
}

function splitList(value: string): string[] {
  return value
    .split(/[,;\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function draftSkills(resume: ResumeDraft): string[] {
  const { languages, frameworks, tools, other } = resume.skills;
  return [...splitList(languages), ...splitList(frameworks), ...splitList(tools), ...splitList(other)];
}

export function resumeToText(resume: ResumeDraft): string {
  const { contact } = resume;
  return [
    contact.fullName,
    contact.title,
    contact.email,
    contact.phone,
    contact.location,
    contact.linkedin,
    contact.github,
    contact.portfolio,
    resume.summary,
    ...resume.experience.flatMap((entry) => [
      entry.title,
      entry.company,
      entry.location,
      entry.startDate,
      entry.current ? "Present" : entry.endDate,
      ...entry.bullets,
    ]),
    ...resume.projects.flatMap((entry) => [
      entry.name,
      entry.description,
      ...entry.technologies,
      entry.url,
      ...entry.bullets,
    ]),
    ...resume.education.flatMap((entry) => [entry.degree, entry.field, entry.institution, entry.grade]),
    draftSkills(resume).join(" "),
    ...resume.certifications.flatMap((entry) => [entry.name, entry.issuer]),
  ]
    .filter(Boolean)
    .join("\n");
}

export function resumeToParsed(resume: ResumeDraft, now: Date = new Date()): ParsedResume {
  return {
    college: undefined,
    cgpa: null,
    skills: draftSkills(resume).map((name) => ({ name, category: "other" as const })),
    experience: resume.experience.map((entry) => ({
      title: entry.title,
      company: entry.company || undefined,
      months: monthsBetween(entry.startDate, entry.endDate, entry.current, now),
      bullets: entry.bullets.filter(Boolean),
    })),
    projects: resume.projects.map((entry) => ({
      name: entry.name,
      tech: splitList(entry.technologies.join(",")),
      bullets: entry.bullets.filter(Boolean),
      has_metrics: [...entry.bullets, entry.description].some((text) => /\d/.test(text)),
      link: entry.url || undefined,
    })),
    education: resume.education.map((entry) => ({
      degree: [entry.degree, entry.field].filter(Boolean).join(" "),
      year: Number(/(\d{4})/.exec(entry.endDate)?.[1]) || undefined,
    })),
    certifications: resume.certifications.map((entry) => entry.name).filter(Boolean),
    links: {
      github: resume.contact.github || undefined,
      linkedin: resume.contact.linkedin || undefined,
      other: resume.contact.portfolio ? [resume.contact.portfolio] : undefined,
    },
  };
}

export function scoreResumeDraft(
  resume: ResumeDraft,
  role: Role,
  now: Date = new Date()
): Scores {
  return scoreProfile({
    parsed: resumeToParsed(resume, now),
    resumeText: resumeToText(resume),
    role,
  });
}

/**
 * Bullets worth improving first: entries with the fewest role keywords and no
 * metric come first, so the AI budget is spent where the score is weakest.
 */
export function weakestBullets(
  resume: ResumeDraft,
  role: Role,
  limit = 2
): { experienceIndex: number; bulletIndex: number }[] {
  const keywords = role.keywords.map((keyword) => keyword.toLowerCase());
  const candidates: { experienceIndex: number; bulletIndex: number; rank: number }[] = [];

  resume.experience.forEach((entry, experienceIndex) => {
    entry.bullets.forEach((bullet, bulletIndex) => {
      if (!bullet.trim()) return;
      const text = bullet.toLowerCase();
      const keywordHits = keywords.filter((keyword) => text.includes(keyword)).length;
      const hasMetric = /\d/.test(bullet);
      candidates.push({ experienceIndex, bulletIndex, rank: keywordHits * 2 + (hasMetric ? 1 : 0) });
    });
  });

  return candidates
    .sort((a, b) => a.rank - b.rank || a.experienceIndex - b.experienceIndex || a.bulletIndex - b.bulletIndex)
    .slice(0, limit)
    .map(({ experienceIndex, bulletIndex }) => ({ experienceIndex, bulletIndex }));
}
