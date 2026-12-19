import type { ResumeDraft } from "./schema";

/** Browser helpers for exporting the resume as a file. */

export function resumeFileName(resume: ResumeDraft, extension: "pdf" | "docx"): string {
  const base =
    (resume.contact.fullName || "resume")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "resume";
  return `${base}-resume.${extension}`;
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
  } finally {
    // Revoke on the next tick so the click has started the download.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
