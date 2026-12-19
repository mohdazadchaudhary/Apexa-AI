import { z } from "zod";

export const SCORE_COMPONENTS = [
  "skills",
  "projects",
  "experience",
  "platform",
  "keywords",
  "college",
] as const;

export type ScoreComponent = (typeof SCORE_COMPONENTS)[number];

/** Weights must cover every component and sum to exactly 1. */
export const WeightsSchema = z
  .object({
    skills: z.number().min(0).max(1),
    projects: z.number().min(0).max(1),
    experience: z.number().min(0).max(1),
    platform: z.number().min(0).max(1),
    keywords: z.number().min(0).max(1),
    college: z.number().min(0).max(1),
  })
  .refine(
    (weights) => Math.abs(Object.values(weights).reduce((a, b) => a + b, 0) - 1) < 1e-9,
    { message: "weights must sum to 1" }
  );

export type Weights = z.infer<typeof WeightsSchema>;

const WeightOverrideSchema = z
  .object({
    skills: z.number().min(0).max(1).optional(),
    projects: z.number().min(0).max(1).optional(),
    experience: z.number().min(0).max(1).optional(),
    platform: z.number().min(0).max(1).optional(),
    keywords: z.number().min(0).max(1).optional(),
    college: z.number().min(0).max(1).optional(),
  })
  .refine(
    (override) => {
      const values = Object.values(override).filter((v): v is number => v !== undefined);
      if (values.length === 0) return true;
      // A partial override must still describe a full weight set that sums to 1.
      return values.length === SCORE_COMPONENTS.length &&
        Math.abs(values.reduce((a, b) => a + b, 0) - 1) < 1e-9;
    },
    { message: "a role weight override must set every component and sum to 1" }
  );

export const RoleSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9-]+$/, "role id must be lowercase letters, digits or dashes"),
    title: z.string().min(1),
    must_skills: z.array(z.string().min(1)).min(3, "a role needs at least 3 must skills"),
    good_skills: z.array(z.string().min(1)),
    keywords: z.array(z.string().min(1)).min(5, "a role needs at least 5 keywords"),
    languages: z.array(z.string().min(1)),
    salary_lpa: z.tuple([z.number().nonnegative(), z.number().nonnegative()]),
    work_mode: z.array(z.enum(["onsite", "hybrid", "remote"])).min(1),
    typical_hours: z.enum(["fixed", "flexible", "shift"]),
    workload: z.enum(["relaxed", "balanced", "intense"]),
    fullMarksMonths: z.number().positive().optional(),
    weights: WeightOverrideSchema.optional(),
    /** Provenance once salary/hours/workload are verified against real postings. */
    market_data: z
      .object({
        source: z.string().min(1),
        verified_at: z.string().min(1),
        sample_size: z.number().int().positive().optional(),
      })
      .optional(),
  })
  .superRefine((role, ctx) => {
    if (role.salary_lpa[0] > role.salary_lpa[1]) {
      ctx.addIssue({
        code: "custom",
        message: "salary_lpa minimum must not exceed maximum",
        path: ["salary_lpa"],
      });
    }
  });

export type Role = z.infer<typeof RoleSchema>;

export const RolesSchema = z
  .array(RoleSchema)
  .min(1)
  .superRefine((roles, ctx) => {
    const seen = new Set<string>();
    roles.forEach((role, index) => {
      if (seen.has(role.id)) {
        ctx.addIssue({
          code: "custom",
          message: `duplicate role id "${role.id}"`,
          path: [index, "id"],
        });
      }
      seen.add(role.id);
    });
  });

/** Canonical skill name -> alternative spellings. */
export const SynonymsSchema = z.record(z.string().min(1), z.array(z.string().min(1)));

export const CollegeTiersSchema = z
  .object({
    tiers: z
      .array(
        z.object({
          score: z.number().min(0).max(100),
          colleges: z.array(z.string().min(1)).min(1),
        })
      )
      .min(1),
    defaultScore: z.number().min(0).max(100),
  })
  .refine(
    ({ tiers }) => tiers.every((tier, i) => i === 0 || tier.score < tiers[i - 1]!.score),
    { message: "tier scores must be strictly decreasing (best tier first)" }
  );
