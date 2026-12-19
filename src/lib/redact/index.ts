const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

/** Loose phone shape; the digit count is checked after matching to spare dates, years and CGPA. */
const PHONE_PATTERN = /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{1,5}\)?[\s.-]?){2,5}\d{2,4}/g;

const NAME_BLOCKLIST =
  /\b(resume|curriculum|vitae|summary|profile|contact|experience|education|skills|projects|certifications|developer|engineer|designer|analyst|manager|intern|student|university|college|institute)\b/i;

const ADDRESS_WORDS =
  /\b(road|street|nagar|colony|sector|flat|apartment|mumbai|delhi|pune|thane|maharashtra|india)\b/i;

export interface RedactionResult {
  text: string;
  removed: { emails: number; phones: number; names: number; addresses: number };
}

function isNameLike(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 48) return false;
  if (/\d|@|http|\[/.test(trimmed)) return false;
  if (NAME_BLOCKLIST.test(trimmed)) return false;
  const words = trimmed.split(/\s+/);
  if (words.length < 2 || words.length > 4) return false;
  return words.every((word) => /^[A-Z][A-Za-z.'-]*$/.test(word));
}

/**
 * Best-effort personal data removal before any external LLM call:
 * emails, phones, addresses and the candidate name (never skills or companies).
 */
export function redactPersonalData(input: string): RedactionResult {
  const removed = { emails: 0, phones: 0, names: 0, addresses: 0 };

  let text = input.replace(EMAIL_PATTERN, () => {
    removed.emails += 1;
    return "[EMAIL]";
  });

  text = text.replace(PHONE_PATTERN, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) return match;
    removed.phones += 1;
    return "[PHONE]";
  });

  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (/^\s*address\s*:/i.test(line)) {
      lines[i] = line.replace(/^(\s*address\s*:\s*).*$/i, "$1[ADDRESS]");
      removed.addresses += 1;
      continue;
    }
    if (
      !line.includes("[PHONE]") &&
      /\b\d{6}\b/.test(line) &&
      ADDRESS_WORDS.test(line)
    ) {
      lines[i] = "[ADDRESS]";
      removed.addresses += 1;
    }
  }
  text = lines.join("\n");

  text = text.replace(/^(\s*name\s*:\s*).+$/im, (_match, label: string) => {
    removed.names += 1;
    return `${label}[NAME]`;
  });

  if (removed.names === 0) {
    const all = text.split("\n");
    const index = all.slice(0, 8).findIndex(isNameLike);
    if (index !== -1) {
      all[index] = "[NAME]";
      text = all.join("\n");
      removed.names += 1;
    }
  }

  return { text, removed };
}
