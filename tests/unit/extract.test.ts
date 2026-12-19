import JSZip from "jszip";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { ExtractError, extractRawText, extractResumeText, MIN_EXTRACTED_CHARS } from "@/lib/extract";
import { ocrResumeText } from "@/lib/extract/ocr";
import { normaliseText } from "@/lib/extract/normalise";
import type { LlmCompleteArgs } from "@/lib/llm";

const LONG_TEXT =
  "Mohd Azad Chaudhary - Backend Developer with four years of experience building REST APIs " +
  "in Java and Node.js. Skilled in SQL, Docker and Redis. Projects: a payments service and " +
  "an analytics dashboard. Education: B.E. in Information Technology.";

async function makePdf(text: string | null): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage();
  if (text) {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    page.drawText(text.slice(0, 80), { x: 40, y: 720, font, size: 11 });
    page.drawText(text.slice(80, 160), { x: 40, y: 700, font, size: 11 });
    page.drawText(text.slice(160), { x: 40, y: 680, font, size: 11 });
  }
  return doc.save();
}

async function makeDocx(text: string): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "uint8array" });
}

function file(name: string, buffer: Uint8Array) {
  return { name, size: buffer.byteLength, buffer };
}

describe("normaliseText", () => {
  it("cleans bullets, hyphenation and extra blank lines", () => {
    const input = "Skills\r\n\r\n\r\n• React\r\n• Node.js\r\n• back-\r\nend";
    expect(normaliseText(input)).toBe("Skills\n\n- React\n- Node.js\n- backend");
  });
});

describe("extractResumeText", () => {
  it("extracts text from a PDF", async () => {
    const result = await extractResumeText(file("resume.pdf", await makePdf(LONG_TEXT)));
    expect(result.type).toBe("pdf");
    expect(result.text).toContain("Backend Developer");
    expect(result.charCount).toBeGreaterThanOrEqual(MIN_EXTRACTED_CHARS);
  });

  it("extracts text from a DOCX", async () => {
    const result = await extractResumeText(file("resume.docx", await makeDocx(LONG_TEXT)));
    expect(result.type).toBe("docx");
    expect(result.text).toContain("analytics dashboard");
  });

  it("rejects a scan-like PDF with SCANNED_FILE", async () => {
    const emptyPdf = await makePdf(null);
    await expect(extractResumeText(file("scan.pdf", emptyPdf))).rejects.toMatchObject({
      name: "ExtractError",
      code: "SCANNED_FILE",
    });
  });

  it("rejects an unsupported extension", async () => {
    const pdf = await makePdf(LONG_TEXT);
    await expect(extractResumeText(file("resume.txt", pdf))).rejects.toMatchObject({
      code: "UNSUPPORTED_FILE",
    });
  });

  it("rejects a renamed non-PDF", async () => {
    const fake = new TextEncoder().encode("this is not a pdf, just text pretending");
    await expect(extractResumeText(file("resume.pdf", fake))).rejects.toMatchObject({
      code: "UNSUPPORTED_FILE",
    });
  });

  it("rejects files over 5 MB", async () => {
    const big = new Uint8Array(5 * 1024 * 1024 + 1);
    big.set(new TextEncoder().encode("%PDF-"));
    await expect(extractResumeText(file("big.pdf", big))).rejects.toBeInstanceOf(ExtractError);
    await expect(extractResumeText(file("big.pdf", big))).rejects.toMatchObject({
      code: "FILE_TOO_LARGE",
    });
  });
});

describe("extractRawText", () => {
  it("returns short text instead of throwing, so OCR can be attempted", async () => {
    const result = await extractRawText(file("scan.pdf", await makePdf(null)));
    expect(result.text.length).toBeLessThan(MIN_EXTRACTED_CHARS);
  });
});

describe("ocrResumeText", () => {
  it("sends the original scan to the provider and returns its text", async () => {
    const calls: LlmCompleteArgs[] = [];
    const provider = {
      completeJson: async (args: LlmCompleteArgs) => {
        calls.push(args);
        return JSON.stringify({ text: "Recovered resume text" });
      },
    };
    const scan = await makePdf(null);
    const text = await ocrResumeText(file("scan.pdf", scan), provider);
    expect(text).toBe("Recovered resume text");
    expect(calls[0]?.file?.mimeType).toBe("application/pdf");
    expect(calls[0]?.file?.data.byteLength).toBe(scan.byteLength);
  });

  it("returns empty string when the provider replies with garbage", async () => {
    const provider = { completeJson: async () => "not json" };
    const text = await ocrResumeText(file("scan.pdf", await makePdf(null)), provider);
    expect(text).toBe("");
  });
});
