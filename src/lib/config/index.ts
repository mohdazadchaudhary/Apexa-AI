import collegeTiersJson from "@/config/college-tiers.json";
import rolesJson from "@/config/roles.json";
import synonymsJson from "@/config/synonyms.json";
import weightsJson from "@/config/weights.json";

import {
  CollegeTiersSchema,
  RolesSchema,
  SynonymsSchema,
  WeightsSchema,
  type Role,
  type Weights,
} from "./schemas";

export class ConfigError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super(`Invalid configuration:\n- ${issues.join("\n- ")}`);
    this.name = "ConfigError";
    this.issues = issues;
  }
}

export interface AppConfig {
  roles: Role[];
  weights: Weights;
  synonyms: Record<string, string[]>;
  collegeTiers: { tiers: { score: number; colleges: string[] }[]; defaultScore: number };
}

export interface RawConfig {
  roles: unknown;
  weights: unknown;
  synonyms: unknown;
  collegeTiers: unknown;
}

const shippedConfig: RawConfig = {
  roles: rolesJson,
  weights: weightsJson,
  synonyms: synonymsJson,
  collegeTiers: collegeTiersJson,
};

/**
 * Validate configuration and fail fast with every issue listed at once.
 * Called at module load, so a broken config stops the app on startup.
 */
export function loadConfig(raw: RawConfig = shippedConfig): AppConfig {
  const sections = [
    { label: "roles", schema: RolesSchema, value: raw.roles },
    { label: "weights", schema: WeightsSchema, value: raw.weights },
    { label: "synonyms", schema: SynonymsSchema, value: raw.synonyms },
    { label: "collegeTiers", schema: CollegeTiersSchema, value: raw.collegeTiers },
  ];

  const issues = sections.flatMap(({ label, schema, value }) => {
    const result = schema.safeParse(value);
    if (result.success) return [];
    return result.error.issues.map((issue) => {
      const path = issue.path.length > 0 ? `.${issue.path.join(".")}` : "";
      return `${label}${path}: ${issue.message}`;
    });
  });

  if (issues.length > 0) throw new ConfigError(issues);

  return {
    roles: RolesSchema.parse(raw.roles),
    weights: WeightsSchema.parse(raw.weights),
    synonyms: SynonymsSchema.parse(raw.synonyms),
    collegeTiers: CollegeTiersSchema.parse(raw.collegeTiers),
  };
}

export const config: AppConfig = loadConfig();

export function getRole(roleId: string): Role | undefined {
  return config.roles.find((role) => role.id === roleId);
}
