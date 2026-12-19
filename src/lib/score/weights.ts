import { SCORE_COMPONENTS, type Role, type Weights, type ScoreComponent } from "@/lib/config/schemas";

export type WeightMap = Record<ScoreComponent, number>;

/**
 * Role overrides beat defaults. Components that are not available (e.g. no
 * platform data) get weight 0 and the rest are rescaled to sum to 1.
 *
 * Edge case: a role override can zero every component that is available
 * (e.g. it weights only platform, but no platform data exists). Rescaling is
 * then impossible, so the defaults are used instead of scoring the whole
 * profile as 0. An empty `available` set still yields all-zero weights.
 */
export function resolveWeights(
  defaults: Weights,
  role: Role | undefined,
  available: ReadonlySet<ScoreComponent>
): WeightMap {
  const base = {} as WeightMap;
  for (const component of SCORE_COMPONENTS) {
    base[component] = role?.weights?.[component] ?? defaults[component];
  }

  const usable = SCORE_COMPONENTS.filter((component) => available.has(component));
  let source = base;
  let total = usable.reduce((sum, component) => sum + source[component], 0);

  if (total <= 0 && usable.length > 0) {
    source = defaults;
    total = usable.reduce((sum, component) => sum + source[component], 0);
  }

  const weights = {} as WeightMap;
  for (const component of SCORE_COMPONENTS) {
    weights[component] = usable.includes(component) && total > 0 ? source[component] / total : 0;
  }
  return weights;
}
