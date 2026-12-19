import { config } from "@/lib/config";
import type { ResumeDraft, ResumeSectionId } from "./schema";

export interface JdMatchResult {
  score: number | null;
  matchedKeywords: string[];
  missingHardSkills: string[];
  checks: { id: string; label: string; status: "pass" | "review"; detail: string }[];
}

function containsPhrase(text: string, phrase: string): boolean {
  const escaped = phrase
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\s+/g, "\\s+");
  return (
    escaped.length > 0 && new RegExp(`(^|[^a-z0-9+#.])${escaped}(?=$|[^a-z0-9+#.])`, "i").test(text)
  );
}

function resumeContent(resume: ResumeDraft): string {
  return [
    resume.summary,
    ...resume.experience.flatMap((entry) => [entry.title, entry.company, ...entry.bullets]),
    ...resume.projects.flatMap((entry) => [
      entry.name,
      entry.description,
      ...entry.technologies,
      ...entry.bullets,
    ]),
    ...resume.education.flatMap((entry) => [entry.degree, entry.field, entry.institution]),
    resume.skills.languages,
    resume.skills.frameworks,
    resume.skills.tools,
    resume.skills.other,
    ...resume.certifications.map((item) => item.name),
  ]
    .join(" ")
    .toLowerCase();
}

function hasContent(resume: ResumeDraft, section: ResumeSectionId): boolean {
  switch (section) {
    case "summary":
      return Boolean(resume.summary.trim());
    case "experience":
      return resume.experience.some(
        (item) =>
          item.title.trim() || item.company.trim() || item.bullets.some((bullet) => bullet.trim())
      );
    case "projects":
      return resume.projects.some((item) => item.name.trim() || item.bullets.length > 0);
    case "education":
      return resume.education.some((item) => item.institution.trim() || item.degree.trim());
    case "skills":
      return Boolean(Object.values(resume.skills).some((value) => value.trim()));
    case "certifications":
      return resume.certifications.some((item) => item.name.trim());
  }
}

export function analyzeJobDescription(resume: ResumeDraft, jobDescription: string): JdMatchResult {
  const jd = jobDescription.toLowerCase();
  const content = resumeContent(resume);
  const hardSkills = new Set([
    ...Object.keys(config.synonyms),
    ...config.roles.flatMap((role) => role.must_skills),
  ]);
  const detectedSkills = [...hardSkills].filter((skill) =>
    [skill, ...(config.synonyms[skill] ?? [])].some((phrase) => containsPhrase(jd, phrase))
  );
  const matchedHardSkills = detectedSkills.filter((skill) =>
    [skill, ...(config.synonyms[skill] ?? [])].some((phrase) => containsPhrase(content, phrase))
  );
  const missingHardSkills = detectedSkills.filter((skill) => !matchedHardSkills.includes(skill));
  const keywords = new Set([...hardSkills, ...config.roles.flatMap((role) => role.keywords)]);
  const detectedKeywords = [...keywords].filter((term) =>
    [term, ...(config.synonyms[term] ?? [])].some((phrase) => containsPhrase(jd, phrase))
  );
  const matchedKeywords = detectedKeywords.filter((term) =>
    [term, ...(config.synonyms[term] ?? [])].some((phrase) => containsPhrase(content, phrase))
  );
  const hasMetrics =
    resume.experience.some((entry) =>
      entry.bullets.some((bullet) => /\b\d+(?:[,.]\d+)*(?:%|x|\+)?\b/i.test(bullet))
    ) ||
    resume.projects.some((entry) =>
      entry.bullets.some((bullet) => /\b\d+(?:[,.]\d+)*(?:%|x|\+)?\b/i.test(bullet))
    );

  const checks: JdMatchResult["checks"] = [
    ...(["summary", "experience", "education", "skills"] as const).map((section) => ({
      id: `section-${section}`,
      label: `${section[0]!.toUpperCase()}${section.slice(1)} section`,
      status: hasContent(resume, section) ? ("pass" as const) : ("review" as const),
      detail: hasContent(resume, section)
        ? "Section has content."
        : "Consider adding this standard section.",
    })),
    {
      id: "metrics",
      label: "Measurable impact",
      status: hasMetrics ? "pass" : "review",
      detail: hasMetrics
        ? "At least one bullet includes a number."
        : "No numeric outcomes found. Add a real metric if you have one.",
    },
    {
      id: "headings",
      label: "Standard headings",
      status: "pass",
      detail: "Preview uses standard ATS section headings.",
    },
  ];

  return {
    score: detectedKeywords.length
      ? Math.round((matchedKeywords.length / detectedKeywords.length) * 100)
      : null,
    matchedKeywords,
    missingHardSkills,
    checks,
  };
}
