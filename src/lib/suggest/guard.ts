import { config } from "@/lib/config";

const PLACEHOLDER = /\[[^\]]*\]/g;

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function mentions(haystack: string, needle: string): boolean {
  return new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle.toLowerCase())}([^a-z0-9]|$)`).test(
    haystack
  );
}

/**
 * A rewrite may only use facts already in the resume:
 * - numbers in the improved bullet must appear in the resume (placeholders like
 *   [add number] are allowed),
 * - a known skill may only appear if the resume already mentions it.
 */
export function isRewriteGrounded(
  original: string,
  improved: string,
  resumeText: string
): boolean {
  const source = `${resumeText}\n${original}`.toLowerCase();
  const cleaned = improved.replace(PLACEHOLDER, " ").toLowerCase();

  const numbers = cleaned.match(/\d+(?:\.\d+)?%?/g) ?? [];
  if (numbers.some((number) => !source.includes(number))) return false;

  const knownSkills = [
    ...Object.keys(config.synonyms),
    ...config.roles.flatMap((role) => [...role.must_skills, ...role.good_skills]),
  ];

  for (const skill of knownSkills) {
    const spellings = [skill, ...(config.synonyms[skill] ?? [])].map((name) => name.toLowerCase());
    const usedInRewrite = spellings.some((spelling) => mentions(cleaned, spelling));
    if (!usedInRewrite) continue;
    const presentInSource = spellings.some((spelling) => source.includes(spelling));
    if (!presentInSource) return false;
  }

  return true;
}

export function filterGroundedRewrites(
  rewrites: { original: string; improved: string }[],
  resumeText: string
): { original: string; improved: string }[] {
  return rewrites.filter((rewrite) =>
    isRewriteGrounded(rewrite.original, rewrite.improved, resumeText)
  );
}
