import { config } from "@/lib/config";

import type { ParsedResume } from "./schema";

/** Map a skill spelling to its canonical name using synonyms.json. */
export function canonicalSkill(name: string): string {
  const needle = name.trim().toLowerCase();
  for (const [canonical, aliases] of Object.entries(config.synonyms)) {
    if (
      canonical.toLowerCase() === needle ||
      aliases.some((alias) => alias.toLowerCase() === needle)
    ) {
      return canonical;
    }
  }
  return name.trim();
}

export function normaliseSkills(skills: ParsedResume["skills"]): ParsedResume["skills"] {
  const byName = new Map<string, ParsedResume["skills"][number]>();
  for (const skill of skills) {
    const name = canonicalSkill(skill.name);
    const key = name.toLowerCase();
    if (!byName.has(key)) byName.set(key, { ...skill, name });
  }
  return [...byName.values()];
}

export function normaliseParsedResume(parsed: ParsedResume): ParsedResume {
  return { ...parsed, skills: normaliseSkills(parsed.skills) };
}
