import { createGame, disabledReason, step } from '../src/game/engine';
import { PUBLIC_TECHS, countAgiTechs, countRivalAgiTechs } from '../src/game/content/techs';
import { SYNTH_PROPOSAL_EVENT_ID } from '../src/game/content/story-events';
import { isOpenGrassroots } from '../src/game/content/ideology';
import { techCost } from '../src/game/systems/research';
import { finances } from '../src/game/systems/market';
import {
  hireFee,
  idealAlignmentScore,
  playerStaff,
  poolTalents,
  trainCost,
} from '../src/game/systems/talents';
import { round, type Action, type GameState, type OriginId, type Pace } from '../src/game/state';

const AGI_TECH_ORDER = [
  'data_clean',
  'long_context',
  'moe',
  'quantization',
  'hv_power',
  'gpu_cluster',
  'rlhf',
  'licensed_corpus',
  'tool_agent',
  'open_distill',
  'cot_reasoning',
  'safety_guard',
  'custom_asic',
  'synthetic_data',
  'self_play',
  'agi_scientist',
  'liquid_cooling',
  'smart_grid',
  'renewable_ppa',
  'mega_battery',
  'pim_chip',
  'smr_nuclear',
  'multi_agent',
  'photonic_cluster',
  'agi_recursive',
  'fusion_pilot',
  'agi_hyperbrain',
  'multimodal_corpus',
  'native_video',
  'bci_data',
  'physics_dataset',
  'agi_world_model',
];

export function play(
  seed: string,
  strategy:
    | 'balanced'
    | 'open'
    | 'agi'
    | 'profit'
    | 'monopoly'
    | 'science'
    | 'notec' = 'balanced',
  origin: OriginId = 'garage',
  pace: Pace = 'standard',
): GameState {
  let s = createGame(seed, 'Automated Co', 'TEST', 'free', origin, pace);
  let iterations = 0;
  while (!s.ending && iterations++ < 2500) {
    const candidates: Action[] = [];
    if (!s.eventResolved) {
      const preferred =
        s.eventId === SYNTH_PROPOSAL_EVENT_ID
          ? strategy === 'science'
            ? 0
            : 1
          : strategy === 'open' || strategy === 'agi' || strategy === 'science'
            ? 0
            : strategy === 'profit'
              ? 1
              : s.resources.cash > 60
                ? 0
                : 1;
      candidates.push(
        { type: 'event', choice: preferred },
        { type: 'event', choice: 1 - preferred },
      );
    } else if (s.ap > 0) {
      const myAgi = countAgiTechs(s);
      if (
        strategy === 'agi' &&
        s.models.length > 0 &&
        s.month >= s.agiClaimCooldownUntil &&
        (myAgi >= 2 || (myAgi >= 1 && s.month >= (pace === 'standard' ? 42 : 126)))
      ) {
        candidates.push({ type: 'agi', choice: 'announce' });
      }
      if (strategy === 'agi' && myAgi >= 1 && !s.agiTest && !s.agiVerified && s.resources.cash > 60) {
        candidates.push({ type: 'agi', choice: 'test' });
      }
      const f = finances(s);
      if (s.resources.cash < Math.max(45, f.expense * 2.2)) {
        candidates.push({ type: 'act', action: 'finance' });
      }

      // Free 0-AP retention check: gently raise pay for dissatisfied core staff when flush
      const staff = playerStaff(s);
      if (s.resources.cash > f.expense * 3) {
        const unhappy = staff.find(
          (t) => t.satisfaction < 44 && t.salary < t.expectedSalary * 1.15,
        );
        if (unhappy) {
          candidates.push({
            type: 'adjustComp',
            talentId: unhappy.id,
            salary: round(unhappy.expectedSalary * 1.2),
            equity: unhappy.equity,
          });
        }
      }

      if (s.project && origin === 'corporate')
        candidates.push({ type: 'origin', skill: 'priority' });
      if (origin === 'chipmaker' && s.resources.cash > 60)
        candidates.push({ type: 'origin', skill: 'tapeout' });
      if (origin === 'quant' && s.resources.cash < 80)
        candidates.push({ type: 'origin', skill: 'alpha' });
      if (origin === 'hacker') {
        if (!s.originState.formalized && s.resources.trust > 16) {
          const target = s.rivals.find((r) => !isOpenGrassroots(r.ideology));
          if (target) {
            candidates.push({
              type: 'origin',
              skill: 'directAction',
              rivalId: target.id,
            });
          }
        }
        if (s.project && s.originState.formalized) {
          candidates.push({ type: 'origin', skill: 'rogue' });
        }
      }
      if (origin === 'university') {
        candidates.push({ type: 'origin', skill: 'paper' });
        if (s.models.length && !s.originState.productGapClosed)
          candidates.push({ type: 'origin', skill: 'productManager' });
      }
      if (origin === 'hacker' && s.models.length && s.resources.cash > 90)
        candidates.push({ type: 'origin', skill: 'incorporate' });

      // Snipe any rival getting dangerously close to AGI (unless playing passive 'notec')
      if (strategy !== 'notec') {
        const threat = s.rivals.find(
          (r) => countRivalAgiTechs(r.technologies) >= 2 || (r.agiProgress ?? 0) >= 72,
        );
        if (threat) {
          candidates.push({
            type: 'diplomacy',
            rivalId: threat.id,
            kind: 'snipe',
          });
          candidates.push({
            type: 'diplomacy',
            rivalId: threat.id,
            kind: 'ally',
          });
        }
      }

      if (s.project && s.project.work >= s.project.required) {
        candidates.push({
          type: 'release',
          policy: {
            open:
              strategy === 'open' ||
              strategy === 'monopoly' ||
              origin === 'opensource',
            price:
              strategy === 'profit'
                ? 'premium'
                : strategy === 'agi' || strategy === 'balanced'
                  ? 'standard'
                  : 'low',
            free:
              strategy === 'monopoly' && s.month >= (pace === 'standard' ? 10 : 24)
                ? 25
                : strategy === 'open'
                  ? 10
                  : 0,
          },
        });
      }

      if (!s.project) {
        candidates.push(
          {
            type: 'start',
            name: `TEST-${s.models.length + 1}`,
            scale:
              s.models.length === 0
                ? ['university', 'opensource', 'hacker'].includes(origin)
                  ? 'small'
                  : 'medium'
                : s.resources.cash > 240
                  ? 'moon'
                  : 'medium',
            focus:
              strategy === 'agi'
                ? ['reasoning', 'agent']
                : ['coding', 'efficiency'],
          },
          {
            type: 'start',
            name: `TEST-${s.models.length + 1}`,
            scale: 'small',
            focus:
              strategy === 'agi'
                ? ['reasoning', 'agent']
                : ['coding', 'agent'],
          },
        );
      }

      // AGI path prioritizes climbing T1 -> T2 -> T3 -> T4 (continual_learn) -> 2× T5 sci-fi techs!
      if (strategy === 'agi' && (s.models.length > 0 || s.project)) {
        for (const id of AGI_TECH_ORDER) {
          if (
            !s.technologies.includes(id) &&
            s.resources.cash >= techCost(s, id) + f.expense
          ) {
            candidates.push({ type: 'tech', id });
          }
        }
      }

      if (f.load > f.capacity * 0.95)
        candidates.push({ type: 'act', action: 'compute' });
      if ((s.project?.safety ?? 100) < 80 && strategy === 'agi')
        candidates.push({ type: 'act', action: 'safety' });

      // Grow concrete entity staff via train or hire from unified pool (skip former-rival hires in 'notec' so 0-tech stays strictly 0-tech!)
      if (staff.length < 5 && s.resources.cash > f.expense * 2.5 + 24) {
        const pool = [...poolTalents(s)]
          .filter((t) => strategy !== 'notec' || !t.formerEmployer)
          .sort(
            (a, b) =>
              idealAlignmentScore(s, b, 'player').score -
              idealAlignmentScore(s, a, 'player').score,
          );
        const pick = pool[0];
        if (pick && s.resources.cash >= hireFee(s, pick) + f.expense * 2) {
          candidates.push({
            type: 'hire',
            talentId: pick.id,
            salary: pick.expectedSalary,
            equity: Math.min(s.equity, pick.expectedEquity),
          });
        }
      } else if (s.resources.talent < 26 && s.resources.cash > f.expense * 2.5 + 25) {
        const trainee = [...staff]
          .filter((t) => t.level < 4)
          .sort((a, b) => a.level - b.level)[0];
        if (trainee && s.resources.cash >= trainCost(s, trainee) + f.expense * 2) {
          candidates.push({ type: 'train', talentId: trainee.id });
        }
      }

      if (strategy !== 'notec' && strategy !== 'agi') {
        for (const t of PUBLIC_TECHS) {
          if (
            !t.agiMilestone &&
            !s.technologies.includes(t.id) &&
            s.resources.cash >= techCost(s, t.id) + f.expense * 2
          ) {
            candidates.push({ type: 'tech', id: t.id });
          }
        }
      }

      if (s.resources.trust < 65)
        candidates.push({ type: 'act', action: 'safety' });
      if (strategy === 'monopoly') {
        if (s.resources.trust < 92 || (s.models.at(-1)?.safety ?? 100) < 92)
          candidates.push({ type: 'act', action: 'safety' });
        if (s.resources.hype < 88)
          candidates.push({ type: 'act', action: 'marketing' });
        if (s.product < 100)
          candidates.push({ type: 'act', action: 'product' });
      }
      if (s.product < 72) candidates.push({ type: 'act', action: 'product' });
      if (s.project && s.project.work < s.project.required)
        candidates.push({ type: 'act', action: 'boost' });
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
