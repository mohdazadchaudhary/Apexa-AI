"use client";

import { useMemo, useState, type CSSProperties } from "react";

import type { ResumeDraft } from "@/lib/resume/schema";
import { DEFAULT_TEMPLATE_ID, getResumeTemplate } from "@/lib/resume/templates";
import styles from "./resume-preview.module.css";

export type PaperSize = "A4" | "Letter";

/** Design controls applied to the live preview (and kept out of the ATS text layer). */
export interface ResumeStyle {
  fontFamily: "sans" | "serif";
  fontSizePt: number;
  marginMm: number;
  accentColor: string;
  zoom: number;
}

export const DEFAULT_RESUME_STYLE: ResumeStyle = {
  fontFamily: "sans",
  fontSizePt: 10,
  marginMm: 14,
  accentColor: "#7c3aed",
  zoom: 1,
};

function safeHref(value: string): string | null {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function contactItems(resume: ResumeDraft): { label: string; value: string; href?: string }[] {
  const { contact } = resume;
  return [
    {
      label: "Email",
      value: contact.email,
      href: contact.email ? `mailto:${contact.email}` : undefined,
    },
    {
      label: "Phone",
      value: contact.phone,
      href: contact.phone ? `tel:${contact.phone.replace(/[^+\d]/g, "")}` : undefined,
    },
    { label: "Location", value: contact.location },
    { label: "LinkedIn", value: contact.linkedin, href: safeHref(contact.linkedin) ?? undefined },
    { label: "GitHub", value: contact.github, href: safeHref(contact.github) ?? undefined },
    {
      label: "Portfolio",
      value: contact.portfolio,
      href: safeHref(contact.portfolio) ?? undefined,
    },
  ].filter((item) => item.value);
}

function displayDate(start: string, end: string, current = false): string {
  return [start, current ? "Present" : end].filter(Boolean).join(" – ");
}

export function AtsResumePreview({
  resume,
  templateId = DEFAULT_TEMPLATE_ID,
  style = DEFAULT_RESUME_STYLE,
  paperSize: controlledPaperSize,
  onPaperSizeChange,
}: {
  resume: ResumeDraft;
  templateId?: string;
  style?: ResumeStyle;
  /** Optional controlled paper size so exports can match the preview. */
  paperSize?: PaperSize;
  onPaperSizeChange?: (size: PaperSize) => void;
}) {
  const [internalPaperSize, setInternalPaperSize] = useState<PaperSize>("A4");
  const paperSize = controlledPaperSize ?? internalPaperSize;
  const setPaperSize = onPaperSizeChange ?? setInternalPaperSize;
  const template = getResumeTemplate(templateId);
  const pageStyle = useMemo(
    () =>
      paperSize === "A4"
        ? {
            width: "210mm",
            minHeight: "297mm",
            backgroundSize: "100% 297mm",
            backgroundPosition: "0 -14mm",
          }
        : {
            width: "215.9mm",
            minHeight: "279.4mm",
            backgroundSize: "100% 279.4mm",
            backgroundPosition: "0 -14mm",
          },
    [paperSize]
  );
  const sections = {
    summary: resume.summary.trim() ? (
      <section key="summary">
        <h2>Professional Summary</h2>
        <p>{resume.summary}</p>
      </section>
    ) : null,
    experience: resume.experience.filter(
      (entry) => entry.title || entry.company || entry.bullets.some(Boolean)
    ).length ? (
      <section key="experience">
        <h2>Work Experience</h2>
        {resume.experience
          .filter((entry) => entry.title || entry.company || entry.bullets.some(Boolean))
          .map((entry) => (
            <article key={entry.id} className={styles.entry}>
              <div className={styles.entryHeading}>
                <strong>{entry.title}</strong>
                <span>{displayDate(entry.startDate, entry.endDate, entry.current)}</span>
              </div>
              <p className={styles.meta}>
                {[entry.company, entry.location].filter(Boolean).join(" · ")}
              </p>
              {entry.bullets.some(Boolean) && (
                <ul>
                  {entry.bullets.filter(Boolean).map((bullet, index) => (
                    <li key={`${entry.id}-${index}`}>{bullet}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
      </section>
    ) : null,
    projects: resume.projects.some(
      (entry) => entry.name || entry.description || entry.bullets.some(Boolean)
    ) ? (
      <section key="projects">
        <h2>Projects</h2>
        {resume.projects
          .filter((entry) => entry.name || entry.description || entry.bullets.some(Boolean))
          .map((entry) => (
            <article key={entry.id} className={styles.entry}>
              <div className={styles.entryHeading}>
                <strong>{entry.name}</strong>
                {entry.url &&
                  (safeHref(entry.url) ? (
                    <a href={safeHref(entry.url)!}>{entry.url}</a>
                  ) : (
                    <span>{entry.url}</span>
                  ))}
              </div>
              {entry.description && <p>{entry.description}</p>}
              {entry.technologies.length > 0 && (
                <p className={styles.meta}>{entry.technologies.join(", ")}</p>
              )}
              {entry.bullets.some(Boolean) && (
                <ul>
                  {entry.bullets.filter(Boolean).map((bullet, index) => (
                    <li key={`${entry.id}-${index}`}>{bullet}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
      </section>
    ) : null,
    education: resume.education.some((entry) => entry.institution || entry.degree) ? (
      <section key="education">
        <h2>Education</h2>
        {resume.education
          .filter((entry) => entry.institution || entry.degree)
          .map((entry) => (
            <article key={entry.id} className={styles.entry}>
              <div className={styles.entryHeading}>
                <strong>{[entry.degree, entry.field].filter(Boolean).join(" in ")}</strong>
                <span>{displayDate(entry.startDate, entry.endDate)}</span>
              </div>
              <p className={styles.meta}>
                {[entry.institution, entry.grade].filter(Boolean).join(" · ")}
              </p>
            </article>
          ))}
      </section>
    ) : null,
    skills: Object.values(resume.skills).some((value) => value.trim()) ? (
      <section key="skills">
        <h2>Skills</h2>
        {(["languages", "frameworks", "tools", "other"] as const)
          .filter((key) => resume.skills[key].trim())
          .map((key) => (
            <p key={key}>
              <strong>
                {
                  {
                    languages: "Languages",
                    frameworks: "Frameworks",
                    tools: "Tools",
                    other: "Other",
                  }[key]
                }
                :
              </strong>{" "}
              {resume.skills[key]}
            </p>
          ))}
      </section>
    ) : null,
    certifications: resume.certifications.some((entry) => entry.name) ? (
      <section key="certifications">
        <h2>Certifications</h2>
        {resume.certifications
          .filter((entry) => entry.name)
          .map((entry) => (
            <article key={entry.id} className={styles.entry}>
              <div className={styles.entryHeading}>
                <strong>{entry.name}</strong>
                <span>{entry.date}</span>
              </div>
              <p className={styles.meta}>
                {entry.issuer}
                {entry.issuer && entry.url ? " · " : ""}
                {entry.url &&
                  (safeHref(entry.url) ? (
                    <a href={safeHref(entry.url)!}>{entry.url}</a>
                  ) : (
                    entry.url
                  ))}
              </p>
            </article>
          ))}
      </section>
    ) : null,
  };

  const ordered = resume.sectionOrder.filter((section) => sections[section]);
  const sidebar =
    template.layout === "split"
      ? ordered.filter((section) => template.sidebar.includes(section))
      : [];
  const main = ordered.filter((section) => !sidebar.includes(section));

  return (
    <div className="min-w-0">
      <div className="no-print mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>ATS preview · single-column, selectable text</span>
        <label className="flex items-center gap-2">
          Paper size
          <select
            className="h-8 rounded border border-input bg-card px-2 text-xs text-foreground"
            value={paperSize}
            onChange={(event) => setPaperSize(event.target.value as PaperSize)}
          >
            <option value="A4">A4</option>
            <option value="Letter">US Letter</option>
          </select>
        </label>
      </div>
      <style>{`@page { size: ${paperSize}; margin: 14mm; }`}</style>
      <article
        className={styles.paper}
        data-template={template.id}
        style={
          {
            ...pageStyle,
            padding: `${style.marginMm}mm`,
            fontSize: `${style.fontSizePt}pt`,
            fontFamily:
              style.fontFamily === "serif"
                ? "Georgia, 'Times New Roman', serif"
                : undefined,
            backgroundPosition: `0 -${style.marginMm}mm`,
            zoom: style.zoom,
            "--resume-accent": style.accentColor,
          } as CSSProperties
        }
        aria-label="Live resume preview"
      >
        {(resume.contact.fullName || resume.contact.title || contactItems(resume).length > 0) && (
          <header className={styles.header}>
            {resume.contact.fullName && <h1>{resume.contact.fullName}</h1>}
            {resume.contact.title && <p className={styles.title}>{resume.contact.title}</p>}
            {contactItems(resume).length > 0 && (
              <p className={styles.contact}>
                {contactItems(resume).map((item) => (
                  <span key={`${item.label}-${item.value}`}>
                    {item.href ? <a href={item.href}>{item.value}</a> : item.value}
                  </span>
                ))}
              </p>
            )}
          </header>
        )}
        <div className={styles.paperBody} data-layout={template.layout}>
          {template.layout === "split" ? (
            <>
              {sidebar.length > 0 && (
                <aside className={styles.rail}>{sidebar.map((section) => sections[section])}</aside>
              )}
              <div className={styles.mainColumn}>{main.map((section) => sections[section])}</div>
            </>
          ) : (
            <div className={styles.sections}>
              {ordered.map((section) => sections[section])}
            </div>
          )}
        </div>
        {!resume.contact.fullName &&
          !resume.summary &&
          resume.experience.length === 0 &&
          resume.projects.length === 0 &&
          resume.education.length === 0 &&
          !Object.values(resume.skills).some(Boolean) &&
          resume.certifications.length === 0 && (
            <p className="no-print text-sm text-muted-foreground">
              Your resume preview will appear here as you add information.
            </p>
          )}
      </article>
    </div>
  );
}
