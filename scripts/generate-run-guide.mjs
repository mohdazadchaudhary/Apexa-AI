/**
 * Generates docs/RUN-GUIDE.pdf - a simple, printable guide for running the project.
 * Usage: node scripts/generate-run-guide.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const PAGE = [595.28, 841.89]; // A4
const MARGIN = 52;
const WIDTH = PAGE[0] - MARGIN * 2;
const INK = rgb(0.09, 0.11, 0.1);
const MUTED = rgb(0.36, 0.4, 0.37);
const GREEN = rgb(0.14, 0.39, 0.25);
const CODE_BG = rgb(0.95, 0.96, 0.95);

const doc = await PDFDocument.create();
const regular = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);
const mono = await doc.embedFont(StandardFonts.Courier);

let page = doc.addPage(PAGE);
let y = PAGE[1] - MARGIN;
let pageNumber = 1;

function footer() {
  page.drawText(`Apexa AI - Run Guide - page ${pageNumber}`, {
    x: MARGIN,
    y: 24,
    size: 8,
    font: regular,
    color: MUTED,
  });
}

function newPage() {
  footer();
  page = doc.addPage(PAGE);
  pageNumber += 1;
  y = PAGE[1] - MARGIN;
}

function ensure(height) {
  if (y - height < MARGIN + 12) newPage();
}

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

function title(text) {
  ensure(60);
  page.drawText(text, { x: MARGIN, y: y - 24, size: 24, font: bold, color: INK });
  y -= 42;
  page.drawRectangle({ x: MARGIN, y, width: 64, height: 3, color: GREEN });
  y -= 18;
}

function heading(text) {
  ensure(40);
  y -= 8;
  page.drawText(text, { x: MARGIN, y, size: 14, font: bold, color: GREEN });
  y -= 20;
}

function para(text, color = INK) {
  for (const line of wrap(text, regular, 10.5, WIDTH)) {
    ensure(15);
    if (line) page.drawText(line, { x: MARGIN, y, size: 10.5, font: regular, color });
    y -= 15;
  }
  y -= 4;
}

function code(lines) {
  const rows = lines.flatMap((line) => wrap(line, mono, 9, WIDTH - 20));
  const height = rows.length * 13 + 14;
  ensure(height);
  page.drawRectangle({ x: MARGIN, y: y - height + 6, width: WIDTH, height, color: CODE_BG });
  let rowY = y - 8;
  for (const row of rows) {
    page.drawText(row, { x: MARGIN + 10, y: rowY, size: 9, font: mono, color: INK });
    rowY -= 13;
  }
  y -= height + 10;
}

function bullet(text) {
  const lines = wrap(text, regular, 10.5, WIDTH - 14);
  lines.forEach((line, index) => {
    ensure(15);
    page.drawText(index === 0 ? "-" : " ", { x: MARGIN, y, size: 10.5, font: regular, color: GREEN });
    page.drawText(line, { x: MARGIN + 12, y, size: 10.5, font: regular, color: INK });
    y -= 15;
  });
  y -= 3;
}

// ------------------------------------------------------------------ content
title("Apexa AI - Run Guide");
para(
  "Apexa AI reviews a resume against a job role, scores it with transparent formulas, suggests improvements and recommends the top 3 roles. This guide shows how anyone can run it locally in a few minutes."
);
para("Stack: Next.js 16, TypeScript, Tailwind CSS, Supabase (auth + database + files), Gemini or Ollama for AI.");

heading("1. What you need");
bullet("Node.js 20 or newer (nodejs.org).");
bullet("pnpm - bundled with Node via corepack: run  corepack enable");
bullet("A free Supabase account (supabase.com) for login, database and file storage.");
bullet("A Gemini API key from aistudio.google.com (free tier) - or Ollama for a local model.");

heading("2. Get the code");
code([
  "git clone https://github.com/mohdazadchaudhary/Timevese.git",
  "cd Timevese",
]);

heading("3. Install dependencies");
code(["pnpm install"]);

heading("4. Configure environment (.env.local)");
para("Copy the example file, then fill in your own keys:");
code(["copy .env.example .env.local     (Windows)", "cp .env.example .env.local       (macOS / Linux)"]);
para("Required values:");
bullet("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY - Supabase dashboard, Settings, API.");
bullet("SUPABASE_SERVICE_ROLE_KEY - the secret key (server only, never commit it).");
bullet("GEMINI_API_KEY - from Google AI Studio.");
bullet("Optional: ADMIN_EMAILS (your email, for /admin), GITHUB_TOKEN, JOBO_API_KEY.");

heading("5. Set up the database");
para("In your Supabase project open the SQL Editor and run, in order:");
bullet("the analyses table SQL from docs/03-DATA-MODEL.md");
bullet("supabase/migrations/0001_platform_tables.sql");
bullet("supabase/migrations/0002_profile_fields.sql");
bullet("supabase/migrations/0003_llm_cache.sql");
para("Then in Storage create a private bucket named resumes, and under Authentication make sure Email is enabled (turn Confirm email off for a quick demo).");

heading("6. Run the project");
code(["pnpm dev"]);
para("Open http://localhost:3000, create an account, upload a PDF or DOCX resume, pick a role and press Analyze.");

heading("7. Useful commands");
code([
  "pnpm test        # unit + integration tests",
  "pnpm lint        # ESLint",
  "pnpm typecheck   # TypeScript strict check",
  "pnpm build       # production build",
  "pnpm start       # serve the production build",
]);

heading("8. Deploy (optional)");
bullet("Push the repo to GitHub.");
bullet("Import it in Vercel (vercel.com), framework: Next.js.");
bullet("Add the same environment variables in Project Settings, then deploy.");

heading("9. Troubleshooting");
bullet("\"Invalid login credentials\" - check the email/password, or create the account first.");
bullet("\"Email not confirmed\" - confirm the email, or turn off Confirm email in Supabase.");
bullet("\"Platform tables are missing\" - run the SQL migrations in step 5.");
bullet("\"Could not reach Ollama\" - the AI improver defaults to a local model; set RESUME_IMPROVER_PROVIDER=gemini in .env.local to use Gemini instead.");
bullet("Port 3000 already in use - close the other process or run  pnpm dev -- -p 3001");

para("");
para("Source and docs: github.com/mohdazadchaudhary/Timevese", MUTED);
footer();

mkdirSync(join(root, "docs"), { recursive: true });
const bytes = await doc.save();
writeFileSync(join(root, "docs", "RUN-GUIDE.pdf"), bytes);
console.log(`docs/RUN-GUIDE.pdf written (${pageNumber} page${pageNumber > 1 ? "s" : ""}, ${bytes.length} bytes)`);
