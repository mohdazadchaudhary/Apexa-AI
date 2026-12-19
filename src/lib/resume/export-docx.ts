import type { Paragraph as DocxParagraph } from "docx";

import type { ResumeDraft } from "./schema";
import { DEFAULT_EXPORT_OPTIONS, type ResumeExportOptions } from "./export-pdf";
import { getResumeTemplate } from "./templates";

/**
 * Real Word (.docx) export of the resume, built with the `docx` package
 * (lazy-loaded). Single column, real bullet lists and tab-aligned dates so
 * the document stays easy to edit and parse.
 */

const MM_TO_TWIPS = 1440 / 25.4;

function displayDate(start: string, end: string, current = false): string {
  return [start, current ? "Present" : end].filter(Boolean).join(" - ");
}

export async function exportResumeDocx(
  resume: ResumeDraft,
  options: ResumeExportOptions = {}
): Promise<Blob> {
  const opts = { ...DEFAULT_EXPORT_OPTIONS, ...options };
  const { BorderStyle, Document, Packer, Paragraph, TabStopType, TextRun } = await import("docx");

  const font = opts.fontFamily === "serif" ? "Georgia" : "Calibri";
  const accent = /^#[0-9a-f]{6}$/i.test(opts.accentColor)
    ? opts.accentColor.slice(1).toUpperCase()
    : "7C3AED";
  const half = Math.round(opts.fontSizePt * 2);
  const margin = Math.round(opts.marginMm * MM_TO_TWIPS);
  const paperWidth = opts.paperSize === "Letter" ? 215.9 : 210;
  const contentWidth = Math.round((paperWidth - opts.marginMm * 2) * MM_TO_TWIPS);

  const kind = getResumeTemplate(opts.templateId).heading;
  const upper = kind !== "spaced";
  const headingColor =
    kind === "pill" || kind === "hairline" || kind === "marker" || kind === "spaced"
      ? "18181B"
      : accent;

  const children: DocxParagraph[] = [];

  const heading = (text: string) => {
    const pill = kind === "pill";
    const border =
      kind === "double-rule"
        ? {
            top: { style: BorderStyle.SINGLE, size: 6, color: headingColor, space: 2 },
            bottom: { style: BorderStyle.SINGLE, size: 6, color: headingColor, space: 2 },
          }
        : kind === "rule" || kind === "hairline"
          ? { bottom: { style: BorderStyle.SINGLE, size: 6, color: headingColor, space: 2 } }
          : undefined;
    return new Paragraph({
      spacing: { before: 220, after: 80 },
      shading: pill ? { fill: "EDEDED" } : undefined,
      border,
      children: [
        new TextRun({
          text: `${kind === "marker" ? "- " : ""}${upper ? text.toUpperCase() : text}`,
          bold: !pill && kind !== "spaced",
          italics: pill || kind === "spaced",
          color: headingColor,
          size: half + 2,
          font,
        }),
      ],
    });
  };

  const entryRow = (left: string, right: string) =>
    new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: contentWidth }],
      spacing: { before: 60 },
      children: [
        new TextRun({ text: left, bold: true, size: half + 1, font }),
        ...(right
          ? [new TextRun({ text: `\t${right}`, size: half - 2, color: "666666", font })]
          : []),
      ],
    });

  const meta = (text: string) =>
    new Paragraph({
      spacing: { after: 20 },
      children: [new TextRun({ text, italics: true, size: half - 2, color: "555555", font })],
    });

  const bullet = (text: string) =>
    new Paragraph({
      bullet: { level: 0 },
      spacing: { after: 20 },
      children: [new TextRun({ text, size: half, font })],
    });

  const body = (text: string) =>
    new Paragraph({
      spacing: { after: 40 },
      children: [new TextRun({ text, size: half, font })],
    });

  // Header
  if (resume.contact.fullName) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: resume.contact.fullName, bold: true, size: 38, color: accent, font }),
        ],
      })
    );
  }
  if (resume.contact.title) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: resume.contact.title, italics: true, size: half + 2, color: "555555", font }),
        ],
      })
    );
  }
  const contacts = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.portfolio,
  ].filter(Boolean);
  if (contacts.length) {
    children.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [new TextRun({ text: contacts.join("  |  "), size: half - 2, color: "555555", font })],
      })
    );
  }

  // Sections, in the user's order
  for (const section of resume.sectionOrder) {
    switch (section) {
      case "summary": {
        if (!resume.summary.trim()) break;
        children.push(heading("Professional Summary"), body(resume.summary));
        break;
      }
      case "experience": {
        const entries = resume.experience.filter(
          (entry) => entry.title || entry.company || entry.bullets.some(Boolean)
        );
        if (!entries.length) break;
        children.push(heading("Work Experience"));
        for (const entry of entries) {
          children.push(entryRow(entry.title, displayDate(entry.startDate, entry.endDate, entry.current)));
          const line = [entry.company, entry.location].filter(Boolean).join(" - ");
          if (line) children.push(meta(line));
          for (const item of entry.bullets.filter(Boolean)) children.push(bullet(item));
        }
        break;
      }
      case "projects": {
        const entries = resume.projects.filter(
          (entry) => entry.name || entry.description || entry.bullets.some(Boolean)
        );
        if (!entries.length) break;
        children.push(heading("Projects"));
        for (const entry of entries) {
          children.push(entryRow(entry.name, entry.url));
          if (entry.description) children.push(body(entry.description));
          if (entry.technologies.length) children.push(meta(entry.technologies.join(", ")));
          for (const item of entry.bullets.filter(Boolean)) children.push(bullet(item));
        }
        break;
      }
      case "education": {
        const entries = resume.education.filter((entry) => entry.institution || entry.degree);
        if (!entries.length) break;
        children.push(heading("Education"));
        for (const entry of entries) {
          children.push(
            entryRow(
              [entry.degree, entry.field].filter(Boolean).join(" in "),
              displayDate(entry.startDate, entry.endDate)
            )
          );
          const line = [entry.institution, entry.grade].filter(Boolean).join(" - ");
          if (line) children.push(meta(line));
        }
        break;
      }
      case "skills": {
        const groups = [
          ["Languages", resume.skills.languages],
          ["Frameworks", resume.skills.frameworks],
          ["Tools", resume.skills.tools],
          ["Other", resume.skills.other],
        ] as const;
        if (!groups.some(([, value]) => value.trim())) break;
        children.push(heading("Skills"));
        for (const [label, value] of groups) {
          if (value.trim()) children.push(body(`${label}: ${value}`));
        }
        break;
      }
      case "certifications": {
        const entries = resume.certifications.filter((entry) => entry.name);
        if (!entries.length) break;
        children.push(heading("Certifications"));
        for (const entry of entries) {
          children.push(entryRow(entry.name, entry.date));
          const line = [entry.issuer, entry.url].filter(Boolean).join(" - ");
          if (line) children.push(meta(line));
        }
        break;
      }
    }
  }

  const doc = new Document({
    creator: "Apexa AI",
    title: resume.contact.fullName || "Resume",
    styles: {
      default: { document: { run: { font, size: half } } },
    },
    sections: [
      {
        properties: {
          page: { margin: { top: margin, right: margin, bottom: margin, left: margin } },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
