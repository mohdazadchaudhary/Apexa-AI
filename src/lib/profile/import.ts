/**
 * Local (no-LLM) extraction of profile details from resume text.
 * Runs entirely on the server before anything is sent anywhere, so the
 * candidate's own name, email and phone never leave the machine.
 */

export interface ResumeProfileFields {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
  links: {
    linkedin?: string;
    github?: string;
    stackoverflow?: string;
    instagram?: string;
    x?: string;
    website?: string;
  };
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const URL = /(https?:\/\/[^\s<>"')\]]+|(?:www\.)?(?:linkedin|github|stackoverflow|instagram|x|twitter|medium|behance|dribbble|kaggle|huggingface|leetcode)\.[a-z.]+\/[^\s<>"')\]]*)/gi;

const NAME_BLOCKLIST =
  /\b(resume|curriculum|vitae|summary|profile|contact|experience|education|skills|projects|certifications|developer|engineer|designer|analyst|manager|intern|student|university|college|institute)\b/i;

function isNameLike(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 48) return false;
  if (/\d|@|http|\[/.test(trimmed)) return false;
  if (NAME_BLOCKLIST.test(trimmed)) return false;
  const words = trimmed.split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;
  return words.every((word) => /^[A-Z][A-Za-z.'-]*$/.test(word));
}

function normaliseUrl(raw: string): string {
  const trimmed = raw.replace(/[.,;:]+$/, "");
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function classify(url: string): keyof ResumeProfileFields["links"] | null {
  const lower = url.toLowerCase();
  if (lower.includes("linkedin.com")) return "linkedin";
  if (lower.includes("github.com")) return "github";
  if (lower.includes("stackoverflow.com")) return "stackoverflow";
  if (lower.includes("instagram.com")) return "instagram";
  if (lower.includes("x.com") || lower.includes("twitter.com")) return "x";
  return "website";
}

export function extractProfileFromResumeText(text: string): ResumeProfileFields {
  const result: ResumeProfileFields = { links: {} };

  result.email = EMAIL.exec(text)?.[0];

  // Phone: 10-13 digits with separators, but not years or dates.
  for (const candidate of text.matchAll(/(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{1,5}\)?[\s.-]?){2,5}\d{2,4}/g)) {
    const digits = candidate[0].replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 13) {
      result.phone = candidate[0].trim();
      break;
    }
  }

  const locationMatch = /(?:location|address|based in)\s*[:\-]\s*(.+)/i.exec(text);
  if (locationMatch?.[1]) result.location = locationMatch[1].trim().slice(0, 120);

  const lines = text.split("\n");
  const nameLine = lines.slice(0, 8).find(isNameLike);
  if (nameLine) result.fullName = nameLine.trim();

  for (const match of text.matchAll(URL)) {
    const url = normaliseUrl(match[0]);
    const kind = classify(url);
    if (kind && !result.links[kind]) result.links[kind] = url;
  }

  return result;
}
