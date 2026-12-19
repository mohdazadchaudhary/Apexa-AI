import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";

import { exportResumeDocx } from "@/lib/resume/export-docx";
import { exportResumePdf, pdfSafeText } from "@/lib/resume/export-pdf";
import { EMPTY_RESUME_DRAFT, ResumeDraftSchema, type ResumeDraft } from "@/lib/resume/schema";

const resume: ResumeDraft = ResumeDraftSchema.parse({
  contact: {
    fullName: "Test User",
    title: "Full-Stack Developer",
    email: "test.user@example.com",
    phone: "+91 98765 43210",
    location: "Mumbai, India",
    github: "github.com/testuser",
  },
  summary: "Full-stack developer with three years of React and Node.js experience.",
  experience: [
    {
      id: "e1",
      company: "Acme",
      title: "Software Engineer",
      location: "Remote",
      startDate: "Jan 2023",
      endDate: "",
      current: true,
      bullets: ["Cut page load time by 40% for 2M users.", "Led migration to TypeScript."],
    },
  ],
  projects: [
    {
      id: "p1",
      name: "Dashboard",
      description: "Analytics dashboard",
      technologies: ["React", "TypeScript"],
      url: "https://example.com/dashboard",
      bullets: ["Built 20 reusable chart components."],
    },
  ],
  education: [
    {
      id: "ed1",
      institution: "Viva Institute of Technology",
      degree: "B.Tech",
      field: "Computer Engineering",
      startDate: "2019",
      endDate: "2023",
      grade: "8.5 CGPA",
    },
  ],
  skills: {
    languages: "TypeScript, Python",
    frameworks: "React, Next.js",
    tools: "Git, Docker",
    other: "",
  },
  certifications: [
    { id: "c1", name: "AWS Cloud Practitioner", issuer: "AWS", date: "2024", url: "" },
  ],
});

describe("exportResumePdf", () => {
  it("produces a valid PDF document", async () => {
    const bytes = await exportResumePdf(resume);
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThanOrEqual(1);
  });

  it("does not crash on an empty resume", async () => {
    const bytes = await exportResumePdf(EMPTY_RESUME_DRAFT);
    expect(bytes.length).toBeGreaterThan(100);
  });

  it("stays in range for a long resume and paginates", async () => {
    const long: ResumeDraft = {
      ...resume,
      experience: Array.from({ length: 18 }, (_, i) => ({
        ...resume.experience[0]!,
        id: `e${i}`,
        bullets: Array.from({ length: 6 }, (_, j) => `Achievement ${i}.${j} improved a metric by ${j}0%.`),
      })),
    };
    const bytes = await exportResumePdf(long);
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThan(1);
  });

  it("normalises characters standard fonts cannot encode", () => {
    expect(pdfSafeText("Engineer \u2014 5+ years \u2264 budget\u2026")).toBe(
      "Engineer - 5+ years <= budget..."
    );
  });
});

describe("exportResumeDocx", () => {
  it("produces a real DOCX (zip) blob", async () => {
    const blob = await exportResumeDocx(resume);
    expect(blob.size).toBeGreaterThan(1000);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(String.fromCharCode(bytes[0]!, bytes[1]!)).toBe("PK");
  });

  it("does not crash on an empty resume", async () => {
    const blob = await exportResumeDocx(EMPTY_RESUME_DRAFT);
    expect(blob.size).toBeGreaterThan(500);
  });
});
