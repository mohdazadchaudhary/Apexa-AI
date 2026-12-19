/**
 * Generates the Master Research & Technical Enhancement PDF from the research
 * Markdown documents. No new dependency: uses pdf-lib, already a devDependency.
 * Usage: node scripts/generate-research-pdf.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const SOURCES = args.length
  ? args
  : [
      "docs/research/MASTER-RESEARCH.md",
      "docs/research/HANDBOOK-INTEGRATION.md",
      "docs/research/SCORING-ENGINE-AUDIT.md",
    ];
const OUTPUT = process.env.PDF_OUT ?? "docs/research/APEXA-MASTER-RESEARCH.pdf";
const TITLE =
  process.env.PDF_TITLE ?? "APEXA AI - MASTER RESEARCH & TECHNICAL ENHANCEMENT BLUEPRINT";
const SUBTITLE =
  process.env.PDF_SUBTITLE ??
  "Research integration, system audit, scoring methodology and engineering upgrade";

const PAGE = [595.28, 841.89]; // A4
const MARGIN = 56;
const WIDTH = PAGE[0] - MARGIN * 2;
const INK = rgb(0.08, 0.09, 0.11);
const MUTED = rgb(0.38, 0.4, 0.44);
const PURPLE = rgb(0.486, 0.227, 0.929);
const CODE_BG = rgb(0.95, 0.95, 0.97);
const RULE = rgb(0.85, 0.85, 0.88);

const doc = await PDFDocument.create();
const regular = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const italic = await doc.embedFont(StandardFonts.HelveticaOblique);
const mono = await doc.embedFont(StandardFonts.Courier);

const REPLACEMENTS = [
  ["→", "->"], ["←", "<-"], ["≤", "<="], ["≥", ">="], ["≈", "~"],
  ["×", "x"], ["✓", "yes"], ["✗", "no"], ["–", "-"], ["—", "-"],
  ["‘", "'"], ["’", "'"], ["“", '"'], ["”", '"'], ["•", "*"],
  ["τ", "tau"], ["∩", "&"], ["∪", "U"], ["€", "EUR"], ["…", "..."],
];
function clean(text) {
  let out = String(text);
  for (const [from, to] of REPLACEMENTS) out = out.split(from).join(to);
  return out.replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, "?");
}

function stripInline(text) {
  return clean(text)
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1$2")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/_([^_]+)_/g, "$1");
}

let page = doc.addPage(PAGE);
let y = PAGE[1] - MARGIN;

function wrap(text, font, size, maxWidth) {
  const lines = [];
  for (const paragraph of String(text).split("\n")) {
    if (paragraph === "") {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(" ")) {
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

function wrapCode(text, size, maxWidth) {
  const lines = [];
  for (const rawLine of String(text).split("\n")) {
    const raw = clean(rawLine);
    let line = "";
    for (const char of raw) {
      if (mono.widthOfTextAtSize(line + char, size) > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line += char;
      }
    }
    lines.push(line);
  }
  return lines;
}

function newPage() {
  page = doc.addPage(PAGE);
  y = PAGE[1] - MARGIN;
}

function ensure(height) {
  if (y - height < MARGIN) newPage();
}

const headings = [];
let sectionTitle = "";

function heading(level, text) {
  const sizes = { 1: 17, 2: 13.5, 3: 11.5, 4: 10.5 };
  const size = sizes[level] ?? 10;
  const gapBefore = level === 1 ? 8 : level === 2 ? 16 : 12;
  const lines = wrap(stripInline(text), bold, size, WIDTH);
  ensure(gapBefore + lines.length * (size + 4) + 12);
  y -= gapBefore;
  if (level === 1 && y !== PAGE[1] - MARGIN) newPage();
  if (level <= 2) {
    headings.push({ level, text: stripInline(text), page: doc.getPageCount() - 1 });
  }
  for (const line of lines) {
    page.drawText(line, { x: MARGIN, y: y - size, size, font: bold, color: INK });
    y -= size + 4;
  }
  if (level === 1) {
    page.drawRectangle({ x: MARGIN, y: y - 4, width: 70, height: 2.5, color: PURPLE });
    y -= 12;
    sectionTitle = stripInline(text);
  } else if (level === 2) {
    y -= 4;
  } else {
    y -= 2;
  }
}

function paragraph(text, { font = regular, size = 9.5, indent = 0, color = INK } = {}) {
  const lines = wrap(stripInline(text), font, size, WIDTH - indent);
  for (const line of lines) {
    ensure(size + 4);
    page.drawText(line, { x: MARGIN + indent, y: y - size, size, font, color });
    y -= size + 4;
  }
}

function bullet(text, marker = "-") {
  const indent = 14;
  const lines = wrap(stripInline(text), regular, 9.5, WIDTH - indent);
  lines.forEach((line, index) => {
    ensure(13);
    if (index === 0) {
      page.drawText(marker, { x: MARGIN + 2, y: y - 9.5, size: 9.5, font: regular, color: PURPLE });
    }
    page.drawText(line, { x: MARGIN + indent, y: y - 9.5, size: 9.5, font: regular, color: INK });
    y -= 13;
  });
}

function codeBlock(lines) {
  const size = 8;
  const wrapped = lines.flatMap((line) => wrapCode(line, size, WIDTH - 16));
  const height = wrapped.length * (size + 2.5) + 10;
  ensure(height);
  page.drawRectangle({
    x: MARGIN,
    y: y - height,
    width: WIDTH,
    height,
    color: CODE_BG,
  });
  y -= 5;
  for (const line of wrapped) {
    page.drawText(line, { x: MARGIN + 8, y: y - size, size, font: mono, color: INK });
    y -= size + 2.5;
  }
  y -= 8;
}

function tableRow(cells, widths, { font = regular, size = 7.5, strong = false } = {}) {
  const cellLines = cells.map((cell, i) => wrap(stripInline(cell), strong ? bold : font, size, widths[i] - 6));
  const rowHeight = Math.max(...cellLines.map((lines) => lines.length)) * (size + 2.5) + 6;
  ensure(rowHeight);
  let x = MARGIN;
  for (let i = 0; i < cells.length; i++) {
    if (strong) {
      page.drawRectangle({ x, y: y - rowHeight, width: widths[i], height: rowHeight, color: rgb(0.94, 0.93, 0.98) });
    }
    cellLines[i].forEach((line, index) => {
      page.drawText(line, {
        x: x + 3,
        y: y - size - 3 - index * (size + 2.5),
        size,
        font: strong ? bold : font,
        color: INK,
      });
    });
    x += widths[i];
  }
  y -= rowHeight;
  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: MARGIN + widths.reduce((a, b) => a + b, 0), y },
    thickness: 0.4,
    color: RULE,
  });
}

function table(rows) {
  const columns = Math.max(...rows.map((row) => row.length));
  const widths = Array.from({ length: columns }, () => WIDTH / columns);
  rows.forEach((row, index) => {
    const cells = [...row];
    while (cells.length < columns) cells.push("");
    tableRow(cells, widths, { strong: index === 0 });
  });
  y -= 10;
}

function rule() {
  ensure(14);
  page.drawLine({
    start: { x: MARGIN, y: y - 6 },
    end: { x: MARGIN + WIDTH, y: y - 6 },
    thickness: 0.6,
    color: RULE,
  });
  y -= 14;
}

function renderMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/);
  let inCode = false;
  let code = [];
  let tableRows = [];

  const flushTable = () => {
    if (tableRows.length) {
      table(tableRows);
      tableRows = [];
    }
  };

  for (const raw of lines) {
    const line = raw.replace(/\t/g, "  ");
    if (line.trim().startsWith("```")) {
      flushTable();
      if (inCode) {
        codeBlock(code);
        code = [];
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      code.push(line);
      continue;
    }
    if (/^\|/.test(line.trim())) {
      if (/^\|[\s:|-]+\|$/.test(line.trim())) continue;
      tableRows.push(line.trim().split("|").slice(1, -1).map((cell) => cell.trim()));
      continue;
    }
    flushTable();
    if (line.trim() === "") {
      y -= 5;
      continue;
    }
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      heading(h[1].length, h[2]);
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      rule();
      continue;
    }
    const b = /^(\s*)[-*]\s+(.*)$/.exec(line);
    if (b) {
      bullet(b[2]);
      continue;
    }
    const n = /^(\s*)\d+\.\s+(.*)$/.exec(line);
    if (n) {
      bullet(n[2], "1.");
      continue;
    }
    if (line.startsWith(">")) {
      paragraph(line.replace(/^>\s?/, ""), { font: italic, color: MUTED });
      continue;
    }
    paragraph(line);
  }
  flushTable();
  if (inCode) codeBlock(code);
}

// Cover page
{
  page.drawRectangle({ x: 0, y: PAGE[1] - 260, width: PAGE[0], height: 260, color: rgb(0.06, 0.05, 0.08) });
  page.drawRectangle({ x: MARGIN, y: PAGE[1] - 140, width: 90, height: 4, color: PURPLE });
  const titleLines = wrap(TITLE, bold, 24, WIDTH);
  let coverY = PAGE[1] - 100;
  for (const line of titleLines) {
    page.drawText(line, { x: MARGIN, y: coverY, size: 24, font: bold, color: rgb(1, 1, 1) });
    coverY -= 30;
  }
  const subLines = wrap(SUBTITLE, regular, 12, WIDTH);
  for (const line of subLines) {
    page.drawText(line, { x: MARGIN, y: coverY - 6, size: 12, font: regular, color: rgb(0.8, 0.78, 0.86) });
    coverY -= 17;
  }

  let infoY = PAGE[1] - 320;
  const info = [
    "Apexa AI Resume Analyzer (PS-08) - Timevese",
    "Compiled 19 December 2026",
    "",
    "Contents",
    ...SOURCES.map((source) => `  - ${source}`),
    "",
    "Companion research sources: Sackett et al.; HBS/Accenture Hidden Workers;",
    "Hoffman, Kahn and Li; ATS research pack (27 entries); Resume2Vec; Lo et al.",
  ];
  for (const line of info) {
    page.drawText(clean(line), { x: MARGIN, y: infoY, size: 10, font: regular, color: INK });
    infoY -= 16;
  }
}

// Content starts on a new page
newPage();
for (const source of SOURCES) {
  renderMarkdown(readFileSync(join(root, source), "utf8"));
}

// Table of contents, inserted after the cover
const tocPages = [];
{
  const perPage = 46;
  const entries = headings;
  const pageCount = Math.max(1, Math.ceil(entries.length / perPage));
  for (let i = 0; i < pageCount; i++) {
    const tocPage = doc.insertPage(1 + i, PAGE);
    tocPages.push(tocPage);
    let ty = PAGE[1] - MARGIN;
    tocPage.drawText("Contents", { x: MARGIN, y: ty - 20, size: 20, font: bold, color: INK });
    tocPage.drawRectangle({ x: MARGIN, y: ty - 30, width: 64, height: 2.5, color: PURPLE });
    ty -= 54;
    for (const entry of entries.slice(i * perPage, (i + 1) * perPage)) {
      const indent = entry.level === 1 ? 0 : 16;
      const text = clean(entry.text).slice(0, 72);
      const pageLabel = String(entry.page + 1 + pageCount);
      tocPage.drawText(text, {
        x: MARGIN + indent,
        y: ty,
        size: entry.level === 1 ? 10 : 9,
        font: entry.level === 1 ? bold : regular,
        color: INK,
      });
      tocPage.drawText(pageLabel, {
        x: PAGE[0] - MARGIN - regular.widthOfTextAtSize(pageLabel, 9),
        y: ty,
        size: 9,
        font: regular,
        color: MUTED,
      });
      ty -= entry.level === 1 ? 18 : 15;
    }
  }
}

// Footers with page numbers on every page except the cover
const pages = doc.getPages();
pages.forEach((p, index) => {
  if (index === 0) return;
  const label = `APEXA AI - Master Research & Technical Enhancement Blueprint        ${index + 1} / ${pages.length}`;
  p.drawText(label, { x: MARGIN, y: 26, size: 7.5, font: regular, color: MUTED });
  p.drawText(sectionTitle, { x: MARGIN, y: 15, size: 7, font: regular, color: MUTED });
});

const bytes = await doc.save();
mkdirSync(dirname(join(root, OUTPUT)), { recursive: true });
writeFileSync(join(root, OUTPUT), bytes);
console.log(`${OUTPUT} written (${pages.length} pages, ${Math.round(bytes.length / 1024)} KB)`);
