import { SCORE_COMPONENTS, type Role, type Weights, type ScoreComponent } from "@/lib/config/schemas";

export type WeightMap = Record<ScoreComponent, number>;

/**
 * Role overrides beat defaults. Components that are not available (e.g. no
 * platform data) get weight 0 and the rest are rescaled to sum to 1.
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
  const total = usable.reduce((sum, component) => sum + base[component], 0);

  const weights = {} as WeightMap;
  for (const component of SCORE_COMPONENTS) {
    weights[component] =
      usable.includes(component) && total > 0 ? base[component] / total : 0;
  }
  return weights;
}
