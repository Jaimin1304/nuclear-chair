import type { GameState } from '../state';
import { TECHS } from '../content/techs';

/** Multipliers stack multiplicatively; model safety bonuses stack additively. */
export function technologyEffects(s: GameState) {
  const effects = {
    researchSpeed: 1,
    researchCost: 1,
    inferenceCost: 1,
    capacity: 1,
    safety: 0,
  };
  for (const tech of TECHS) {
    if (!s.technologies.includes(tech.id) || !tech.effects) continue;
    const e = tech.effects;
    effects.researchSpeed *= e.researchSpeed ?? 1;
    effects.researchCost *= e.researchCost ?? 1;
    effects.inferenceCost *= e.inferenceCost ?? 1;
    effects.capacity *= e.capacity ?? 1;
    effects.safety += e.safety ?? 0;
  }
  return effects;
}
