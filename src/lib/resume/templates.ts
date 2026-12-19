import type { ResumeDraft, ResumeSectionId } from "./schema";

/**
 * Named resume templates derived from the supplied PDF samples.
 * One registry feeds the builder picker, the live preview and the exporters,
 * so a template can never mean different things in different places.
 */

export type TemplateHeading = "rule" | "pill" | "double-rule" | "hairline" | "spaced" | "marker";

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  layout: "single" | "split";
  /** Sections rendered in the left rail for split layouts (others go right). */
  sidebar: ResumeSectionId[];
  heading: TemplateHeading;
  font: "sans" | "serif";
  /** Suggested order when this template is applied to an empty draft. */
  sectionOrder: ResumeSectionId[];
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: "technical",
    name: "Technical Classic",
    description: "Centered header, uppercase rules, compact single column. The classic engineering resume.",
    layout: "single",
    sidebar: [],
    heading: "rule",
    font: "sans",
    sectionOrder: ["summary", "skills", "education", "projects", "experience", "certifications"],
  },
  {
    id: "pills",
    name: "Pill Headers",
    description: "Soft gray section pills with italic labels and an airy layout.",
    layout: "single",
    sidebar: [],
    heading: "pill",
    font: "sans",
    sectionOrder: ["summary", "skills", "experience", "education", "certifications"],
  },
  {
    id: "executive",
    name: "Executive Serif",
    description: "Serif body, accent headings framed by fine double rules. For senior roles.",
    layout: "single",
    sidebar: [],
    heading: "double-rule",
    font: "serif",
    sectionOrder: ["summary", "experience", "education", "certifications"],
  },
  {
    id: "minimal",
    name: "Minimal Line",
    description: "Large name, hairline dividers and quiet small-caps headings. Maximum whitespace.",
    layout: "single",
    sidebar: [],
    heading: "hairline",
    font: "sans",
    sectionOrder: ["summary", "experience", "education", "skills", "certifications"],
  },
  {
    id: "editorial",
    name: "Editorial Column",
    description: "Wide spaced headings with a narrow side rail for skills and education.",
    layout: "split",
    sidebar: ["education", "skills"],
    heading: "spaced",
    font: "serif",
    sectionOrder: ["summary", "experience", "projects", "education", "skills", "certifications"],
  },
  {
    id: "bold-split",
    name: "Bold Split",
    description: "Two columns divided by a rule with diamond markers and heavy uppercase headings.",
    layout: "split",
    sidebar: ["summary", "skills", "education"],
    heading: "marker",
    font: "sans",
    sectionOrder: ["experience", "projects", "certifications", "summary", "skills", "education"],
  },
];

export const DEFAULT_TEMPLATE_ID = RESUME_TEMPLATES[0]!.id;

export function getResumeTemplate(id: string | undefined): ResumeTemplate {
  return RESUME_TEMPLATES.find((template) => template.id === id) ?? RESUME_TEMPLATES[0]!;
}

/**
 * Advisory only: recommends a template from the content the user actually has.
 * It is never applied automatically - the user keeps their own template until
 * they explicitly choose another one.
 */
export function suggestTemplate(resume: ResumeDraft): ResumeTemplate {
  const filled = resume.sectionOrder.filter((section) => {
    switch (section) {
      case "summary":
        return Boolean(resume.summary.trim());
      case "experience":
        return resume.experience.length > 0;
      case "projects":
        return resume.projects.length > 0;
      case "education":
        return resume.education.length > 0;
      case "skills":
        return Object.values(resume.skills).some((value) => value.trim());
      case "certifications":
        return resume.certifications.length > 0;
    }
  });

  if (resume.certifications.length > 0 && filled.length >= 4) {
    return getResumeTemplate("executive");
  }
  if (filled.length >= 5) return getResumeTemplate("editorial");
  if (resume.projects.length > 0 && (resume.contact.github || resume.contact.portfolio)) {
    return getResumeTemplate("technical");
  }
  return getResumeTemplate("pills");
}
