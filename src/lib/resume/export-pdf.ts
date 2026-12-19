import type { ResumeDraft } from "./schema";
import { getResumeTemplate, type TemplateHeading } from "./templates";

/**
 * Real PDF export of the resume (not a print dialog). Uses pdf-lib, loaded
 * lazily so the builder page does not pay for it until the user exports.
 * The layout mirrors the single-column, selectable-text ATS preview.
 */

export type ExportPaperSize = "A4" | "Letter";

export interface ResumeExportOptions {
  fontFamily?: "sans" | "serif";
  fontSizePt?: number;
  marginMm?: number;
  accentColor?: string;
  paperSize?: ExportPaperSize;
  templateId?: string;
}

export const DEFAULT_EXPORT_OPTIONS: Required<ResumeExportOptions> = {
  fontFamily: "sans",
  fontSizePt: 10,
  marginMm: 14,
  accentColor: "#7c3aed",
  paperSize: "A4",
  templateId: "modern",
};

const MM_TO_PT = 72 / 25.4;
const PAGE_SIZES: Record<ExportPaperSize, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
};

const REPLACEMENTS: [string, string][] = [
  ["\u2013", "-"],
  ["\u2014", "-"],
  ["\u2018", "'"],
  ["\u2019", "'"],
  ["\u201c", '"'],
  ["\u201d", '"'],
  ["\u2022", "-"],
  ["\u2026", "..."],
  ["\u2192", "->"],
  ["\u2264", "<="],
  ["\u2265", ">="],
  ["\u20b9", "Rs."],
];

/** Standard PDF fonts are WinAnsi-only: normalise typographic characters and drop the rest. */
export function pdfSafeText(input: string): string {
  let text = input;
  for (const [from, to] of REPLACEMENTS) text = text.split(from).join(to);
  return text.replace(/[^\t\n\r\x20-\x7E\xA0-\xFF]/g, "?");
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return { r: 0.486, g: 0.227, b: 0.929 };
  const value = parseInt(match[1]!, 16);
  return { r: ((value >> 16) & 255) / 255, g: ((value >> 8) & 255) / 255, b: (value & 255) / 255 };
}

function displayDate(start: string, end: string, current = false): string {
  return [start, current ? "Present" : end].filter(Boolean).join(" - ");
}

export async function exportResumePdf(
  resume: ResumeDraft,
  options: ResumeExportOptions = {}
): Promise<Uint8Array<ArrayBuffer>> {
  const opts = { ...DEFAULT_EXPORT_OPTIONS, ...options };
  const { PDFDocument, StandardFonts, degrees, rgb } = await import("pdf-lib");

  const doc = await PDFDocument.create();
  const serif = opts.fontFamily === "serif";
  const regular = await doc.embedFont(serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
  const bold = await doc.embedFont(serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(
    serif ? StandardFonts.TimesRomanItalic : StandardFonts.HelveticaOblique
  );

  const [pageWidth, pageHeight] = PAGE_SIZES[opts.paperSize];
  const margin = Math.round(opts.marginMm * MM_TO_PT);
  const width = pageWidth - margin * 2;
  const base = opts.fontSizePt;
  const small = Math.max(7.5, base - 1);
  const accent = hexToRgb(opts.accentColor);
  const accentColor = rgb(accent.r, accent.g, accent.b);
  const ink = rgb(0.09, 0.1, 0.12);
  const muted = rgb(0.36, 0.38, 0.42);

  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  function newPage() {
    page = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  }

  function ensure(height: number) {
    if (y - height < margin) newPage();
  }

  function wrap(text: string, font: typeof regular, size: number, maxWidth: number): string[] {
    const lines: string[] = [];
    for (const paragraph of pdfSafeText(text).split("\n")) {
      if (!paragraph.trim()) continue;
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  function paragraph(
    text: string,
    {
      font = regular,
      size = base,
      color = ink,
      indent = 0,
      gap = 2,
    }: { font?: typeof regular; size?: number; color?: typeof ink; indent?: number; gap?: number } = {}
  ) {
    const lineHeight = size + 2.5;
    for (const line of wrap(text, font, size, width - indent)) {
      ensure(lineHeight);
      page.drawText(line, { x: margin + indent, y: y - size, size, font, color });
      y -= lineHeight;
    }
    y -= gap;
  }

  function row(left: string, right: string, leftSize = base + 0.5) {
    ensure(leftSize + 5);
    const rightText = pdfSafeText(right);
    const rightWidth = right
      ? regular.widthOfTextAtSize(rightText, small) + 8
      : 0;
    if (rightText) {
      page.drawText(rightText, { x: pageWidth - margin - regular.widthOfTextAtSize(rightText, small), y: y - leftSize, size: small, font: regular, color: muted });
    }
    const lines = wrap(left, bold, leftSize, width - rightWidth);
    lines.forEach((line, index) => {
      if (index > 0) ensure(leftSize + 3);
      page.drawText(line, { x: margin, y: y - leftSize, size: leftSize, font: bold, color: ink });
      y -= leftSize + 3;
    });
    y -= 1;
  }

  function headingStyle(): {
    upper: boolean;
    rule: boolean;
    accent: boolean;
    pill: boolean;
    doubleRule: boolean;
    marker: boolean;
    spaced: boolean;
  } {
    const kind: TemplateHeading = getResumeTemplate(opts.templateId).heading;
    const baseStyle = { upper: true, rule: false, accent: false, pill: false, doubleRule: false, marker: false, spaced: false };
    switch (kind) {
      case "pill":
        return { ...baseStyle, pill: true };
      case "double-rule":
        return { ...baseStyle, accent: true, doubleRule: true };
      case "hairline":
        return { ...baseStyle, rule: true };
      case "spaced":
        return { ...baseStyle, upper: false, spaced: true };
      case "marker":
        return { ...baseStyle, marker: true };
      default:
        return { ...baseStyle, rule: true, accent: true };
    }
  }

  function heading(text: string) {
    const style = headingStyle();
    const label = pdfSafeText(style.upper ? text.toUpperCase() : text);
    const size = base + 1;
    const font = style.pill || style.spaced ? italic : bold;
    const color = style.accent ? accentColor : ink;
    ensure(34);
    y -= 8;
    const textY = y - size;

    if (style.pill) {
      const textWidth = font.widthOfTextAtSize(label, size);
      page.drawRectangle({
        x: margin,
        y: y - size - 3,
        width: Math.min(width, textWidth + 16),
        height: size + 6,
        color: rgb(0.93, 0.93, 0.93),
      });
      page.drawText(label, { x: margin + 8, y: textY, size, font, color: rgb(0.25, 0.25, 0.28) });
      y -= size + 12;
      return;
    }

    const offset = style.marker ? 11 : 0;
    if (style.marker) {
      page.drawRectangle({
        x: margin + 1,
        y: textY + 2,
        width: 5,
        height: 5,
        color: ink,
        rotate: degrees(45),
      });
    }
    page.drawText(label, { x: margin + offset, y: textY, size, font, color });
    y -= size + 4;

    if (style.doubleRule) {
      page.drawLine({
        start: { x: margin, y: textY + size + 2 },
        end: { x: pageWidth - margin, y: textY + size + 2 },
        thickness: 0.6,
        color,
      });
    }
    if (style.rule || style.doubleRule) {
      page.drawLine({
        start: { x: margin, y: y },
        end: { x: pageWidth - margin, y: y },
        thickness: 0.6,
        color,
      });
    }
    y -= 5;
  }

  function bullets(items: string[]) {
    const indent = 11;
    for (const item of items.map((value) => value.trim()).filter(Boolean)) {
      const lines = wrap(item, regular, base, width - indent);
      lines.forEach((line, index) => {
        ensure(base + 3);
        if (index === 0) {
          page.drawCircle({
            x: margin + 3,
            y: y - base / 3,
            size: 1.4,
            color: ink,
          });
        }
        page.drawText(line, { x: margin + indent, y: y - base, size: base, font: regular, color: ink });
        y -= base + 3;
      });
    }
    y -= 1;
  }

  // Header
  if (resume.contact.fullName) {
    ensure(30);
    page.drawText(pdfSafeText(resume.contact.fullName), {
      x: margin,
      y: y - 19,
      size: 19,
      font: bold,
      color: accentColor,
    });
    y -= 24;
  }
  if (resume.contact.title) {
    paragraph(resume.contact.title, { font: italic, size: base + 1, color: muted });
  }
  const contacts = [
    resume.contact.email,
    resume.contact.phone,
    resume.contact.location,
    resume.contact.linkedin,
    resume.contact.github,
    resume.contact.portfolio,
  ].filter(Boolean);
  if (contacts.length) paragraph(contacts.join("  |  "), { size: small, color: muted });
  y -= 2;

  // Sections, in the user's order
  for (const section of resume.sectionOrder) {
    switch (section) {
      case "summary": {
        if (!resume.summary.trim()) break;
        heading("Professional Summary");
        paragraph(resume.summary);
        break;
      }
      case "experience": {
        const entries = resume.experience.filter(
          (entry) => entry.title || entry.company || entry.bullets.some(Boolean)
        );
        if (!entries.length) break;
        heading("Work Experience");
        for (const entry of entries) {
          row(entry.title, displayDate(entry.startDate, entry.endDate, entry.current));
          const meta = [entry.company, entry.location].filter(Boolean).join(" - ");
          if (meta) paragraph(meta, { font: italic, size: small, color: muted, gap: 1 });
          bullets(entry.bullets);
          y -= 3;
        }
        break;
      }
      case "projects": {
        const entries = resume.projects.filter(
          (entry) => entry.name || entry.description || entry.bullets.some(Boolean)
        );
        if (!entries.length) break;
        heading("Projects");
        for (const entry of entries) {
          row(entry.name, entry.url);
          if (entry.description) paragraph(entry.description, { gap: 1 });
          if (entry.technologies.length) {
            paragraph(entry.technologies.join(", "), { font: italic, size: small, color: muted, gap: 1 });
          }
          bullets(entry.bullets);
          y -= 3;
        }
        break;
      }
      case "education": {
        const entries = resume.education.filter((entry) => entry.institution || entry.degree);
        if (!entries.length) break;
        heading("Education");
        for (const entry of entries) {
          row(
            [entry.degree, entry.field].filter(Boolean).join(" in "),
            displayDate(entry.startDate, entry.endDate)
          );
          const meta = [entry.institution, entry.grade].filter(Boolean).join(" - ");
          if (meta) paragraph(meta, { font: italic, size: small, color: muted, gap: 1 });
          y -= 3;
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
        heading("Skills");
        for (const [label, value] of groups) {
          if (!value.trim()) continue;
          paragraph(`${label}: ${value}`, { gap: 1 });
        }
        break;
      }
      case "certifications": {
        const entries = resume.certifications.filter((entry) => entry.name);
        if (!entries.length) break;
        heading("Certifications");
        for (const entry of entries) {
          row(entry.name, entry.date);
          const meta = [entry.issuer, entry.url].filter(Boolean).join(" - ");
          if (meta) paragraph(meta, { font: italic, size: small, color: muted, gap: 1 });
          y -= 3;
        }
        break;
      }
    }
  }

  // Page numbers
  const pages = doc.getPages();
  pages.forEach((current, index) => {
    const label = `${index + 1} / ${pages.length}`;
    current.drawText(label, {
      x: pageWidth - margin - regular.widthOfTextAtSize(label, 7.5),
      y: margin / 2,
      size: 7.5,
      font: regular,
      color: muted,
    });
  });

  return (await doc.save()) as Uint8Array<ArrayBuffer>;
}
