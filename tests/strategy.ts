import { createGame, disabledReason, step } from '../src/game/engine';

import { TECHS } from '../src/game/content/techs';
import { agiReadiness } from '../src/game/systems/research';
import { finances } from '../src/game/systems/market';
import type { Action, GameState, OriginId } from '../src/game/state';
export function play(
  seed: string,
  strategy:
    | 'balanced'
    | 'open'
    | 'agi'
    | 'profit'
    | 'monopoly'
    | 'science' = 'balanced',
  origin: OriginId = 'garage',
  pace: 'standard' | 'epic' = 'standard',
): GameState {
  let s = createGame(seed, 'Automated Co', 'TEST', 'free', origin, pace);
  let iterations = 0;
  while (!s.ending && iterations++ < 1500) {
    const candidates: Action[] = [];
    if (!s.eventResolved) {
      const preferred = s.resources.cash > 45 ? 0 : 1;
      candidates.push(
        { type: 'event', choice: preferred },
        { type: 'event', choice: 1 - preferred },
      );
    } else if (s.ap > 0) {
      if (
        strategy === 'agi' &&
        s.month >= (pace === 'standard' ? 8 : 24) &&
        agiReadiness(s).every((g) => g.ready)
      )
        candidates.push({ type: 'agi', choice: 'announce' });
      if (s.resources.cash < (strategy === 'monopoly' ? 75 : 45))
        candidates.push({ type: 'act', action: 'finance' });
      if (s.project && origin === 'corporate')
        candidates.push({ type: 'origin', skill: 'priority' });
      if (s.project && origin === 'hacker')
        candidates.push({ type: 'origin', skill: 'rogue' });
      if (origin === 'university') {
        candidates.push({ type: 'origin', skill: 'paper' });
        if (s.models.length && !s.originState!.productGapClosed)
          candidates.push({ type: 'origin', skill: 'productManager' });
      }
      if (origin === 'hacker' && s.models.length && s.resources.cash > 80)
        candidates.push({ type: 'origin', skill: 'incorporate' });
      if (s.project && s.project.work >= s.project.required)
        candidates.push({
          type: 'release',
          policy: {
            open:
              strategy === 'open' ||
              strategy === 'monopoly' ||
              origin === 'opensource',
            price: strategy === 'profit' ? 'premium' : 'low',
            free:
              strategy === 'monopoly' && s.month >= 18
                ? 25
                : strategy === 'open'
                  ? 10
                  : 0,
          },
        });
      if (!s.project)
        candidates.push(
          {
            type: 'start',
            name: `TEST-${s.models.length + 1}`,
            scale:
              s.models.length === 0
                ? ['university', 'opensource', 'hacker'].includes(origin)
                  ? 'small'
                  : 'medium'
                : 'moon',
            focus:
              strategy === 'agi'
                ? ['reasoning', 'agent']
                : ['coding', 'efficiency'],
          },
          {
            type: 'start',
            name: `TEST-${s.models.length + 1}`,
            scale: 'small',
            focus: ['coding', 'agent'],
          },
        );
      const f = finances(s);
      if (f.load > f.capacity * 0.95)
        candidates.push({ type: 'act', action: 'compute' });
      if ((s.project?.safety ?? 100) < 80 && strategy === 'agi')
        candidates.push({ type: 'act', action: 'safety' });
      if (s.resources.talent < 22)
        candidates.push({ type: 'act', action: 'recruit' });
      if (strategy === 'science' && s.models.length >= 2) {
        for (const t of TECHS)
          if (s.resources.cash > t.cost + f.expense * 3)
            candidates.push({ type: 'tech', id: t.id });
      }
      if (strategy === 'agi')
        for (const id of [
          'data',
          'cot',
          'tools',
          'vision',
          'synthetic',
          'rl',
          'memory',
          'learning',
          'general',
          'selfplay',
        ])
          candidates.push({ type: 'tech', id });
      if (s.resources.trust < 65)
        candidates.push({ type: 'act', action: 'safety' });
      if (strategy === 'monopoly') {
        if (s.resources.trust < 95 || (s.models.at(-1)?.safety ?? 100) < 95)
          candidates.push({ type: 'act', action: 'safety' });
        if (s.resources.hype < 90 && s.month >= 18)
          candidates.push({ type: 'act', action: 'marketing' });
        if (s.product < 100)
          candidates.push({ type: 'act', action: 'product' });
      }
      if (s.product < 75) candidates.push({ type: 'act', action: 'product' });
      if (s.project && s.project.work < s.project.required)
        candidates.push({ type: 'act', action: 'boost' });
      for (const t of TECHS) candidates.push({ type: 'tech', id: t.id });
      candidates.push({ type: 'act', action: 'marketing' });
    }
    candidates.push({ type: 'endMonth' });
    const chosen = candidates.find((a) => !disabledReason(s, a));
    if (!chosen) throw new Error('No valid action');
    s = step(s, chosen);
  }
  if (!s.ending) throw new Error('Strategy failed to terminate');
  return s;
}
