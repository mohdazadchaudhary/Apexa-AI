import { z } from "zod";

/** Caps from docs/03-DATA-MODEL: 5 quick wins, 5 rewrites, 5 gaps. */
export const SUGGESTION_CAPS = { quickWins: 5, rewrites: 5, gaps: 5 } as const;

export const SuggestionsSchema = z.object({
  missing_keywords: z.array(z.string().min(1)).default([]),
  quick_wins: z.array(z.string().min(1)).max(SUGGESTION_CAPS.quickWins).default([]),
  bullet_rewrites: z
    .array(z.object({ original: z.string().min(1), improved: z.string().min(1) }))
    .max(SUGGESTION_CAPS.rewrites)
    .default([]),
  sections_to_add: z.array(z.string().min(1)).default([]),
  skill_gaps_to_learn: z
    .array(z.object({ skill: z.string().min(1), why: z.string().min(1) }))
    .max(SUGGESTION_CAPS.gaps)
    .default([]),
});

export type Suggestions = z.infer<typeof SuggestionsSchema>;
