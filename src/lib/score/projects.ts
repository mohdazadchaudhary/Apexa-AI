import type { Role } from "@/lib/config/schemas";
import { canonicalSkill } from "@/lib/parse/normalise-skills";
import type { ParsedResume } from "@/lib/parse/schema";

import { roundScore } from "./schema";

/**
 * per project: overlap*70 + metrics bonus 15 + link bonus 15
 * projects = min(100, average(top 3) * (1 + 0.1*(min(count,3)-1)))
 */
export function scoreProjects(parsed: ParsedResume, role: Role): number {
  if (parsed.projects.length === 0) return 0;

  const requirements = new Set(
    [...role.must_skills, ...role.good_skills].map((skill) => canonicalSkill(skill).toLowerCase())
  );

  const points = parsed.projects.map((project) => {
    const tech = new Set(project.tech.map((name) => canonicalSkill(name).toLowerCase()));
    const overlap =
      requirements.size === 0
        ? 0
        : [...tech].filter((name) => requirements.has(name)).length / requirements.size;
    return overlap * 70 + (project.has_metrics ? 15 : 0) + (project.link ? 15 : 0);
  });

  const top = [...points].sort((a, b) => b - a).slice(0, 3);
  const average = top.reduce((sum, value) => sum + value, 0) / top.length;
  const count = Math.min(parsed.projects.length, 3);
  return roundScore(Math.min(100, average * (1 + 0.1 * (count - 1))));
}
