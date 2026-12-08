import type { Action, GameState } from '../game/state';
import { translator, type Locale } from '../i18n';
import { gameDate, duration } from '../game/presentation';
interface ModelContext {
  registerTool(
    tool: {
      name: string;
      title: string;
      description: string;
      inputSchema: object;
      annotations: { readOnlyHint: boolean; untrustedContentHint: boolean };
      execute: (input: unknown) => unknown;
    },
    options: { signal: AbortSignal },
  ): void | Promise<void>;
}
export function registerGameTools(
  read: () => GameState | null,
  dispatch: (a: Action) => GameState,
  locale: Locale = 'zh',
) {
  const tr = translator(locale);
  const context = (document as Document & { modelContext?: ModelContext })
    .modelContext;
  if (!context?.registerTool) return;
  const lifecycle = new AbortController();
  const summary = (s: GameState) => ({
    month: s.month,
    date: gameDate(s),
    duration: duration(s),
    origin: s.origin,
    originState: s.originState,
    actions: s.ap,
    resources: s.resources,
    project: s.project
      ? {
          name: s.project.name,
          progress: Math.floor((s.project.work / s.project.required) * 100),
        }
      : null,
    event: s.eventResolved ? null : s.eventId,
    ending: s.ending,
  });
  const definitions = [
    {
      name: 'read_company_state',
      title: '读取 AI 公司状态',
      description: '读取当前游戏的资源、研发进度和待处理事件。',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, untrustedContentHint: false },
      execute: () => {
        const s = read();
        return s ? summary(s) : { status: tr('在标题页，请先创办公司') };
      },
    },
    {
      name: 'take_ceo_action',
      title: '执行 CEO 游戏决策',
      description:
        '通过游戏引擎执行一项决策。可消耗现金、行动点或结束本月；事件必须先处理。与界面使用相同规则。',
      inputSchema: {
        type: 'object',
        properties: {
          action: {
            type: 'object',
            description:
              'Game Action: start(name,scale,focus); act(action); tech(id); event(choice); release(policy); agi(choice); origin(skill); pivot(focus); cancel; endMonth.',
            properties: {
              type: {
                enum: [
                  'start',
                  'act',
                  'tech',
                  'hire',
                  'fire',
                  'train',
                  'adjustComp',
                  'poachTalent',
                  'event',
                  'diplomacy',
                  'release',
                  'agi',
                  'origin',
                  'pivot',
                  'cancel',
                  'endMonth',
                ],
              },
            },
            required: ['type'],
          },
        },
        required: ['action'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, untrustedContentHint: false },
      execute: async (input: unknown) => {
        if (
          !input ||
          typeof input !== 'object' ||
          !('action' in input) ||
          Object.keys(input).some((k) => k !== 'action')
        )
          throw new Error(tr('需要一个 action 对象。'));
        const next = dispatch((input as { action: Action }).action);
        await new Promise<void>((resolve) => {
          if (typeof requestAnimationFrame === 'function')
            requestAnimationFrame(() => resolve());
          else queueMicrotask(resolve);
        });
        return summary(next);
      },
    },
  ];
  for (const definition of definitions) {
    try {
      void Promise.resolve(
        context.registerTool(
          {
            ...definition,
            title: tr(definition.title),
            description: tr(definition.description),
          },
          { signal: lifecycle.signal },
        ),
      ).catch(() => {});
    } catch {
      /* Unsupported experimental implementation: game still works. */
    }
  }
  return () => lifecycle.abort();
}
