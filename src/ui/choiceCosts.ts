import { resolveSkillChoice } from '../engine/skillCheck';
import type { SceneChoice } from '../types';

type Price = { stat: 'health' | 'sanity'; label: string };

/** Describe only costs already advertised by the common effect. A d20 failure
 * may override that amount; do not imply that every outcome costs the same. */
export function getChoiceCosts(choice: SceneChoice): Price[] {
  const prices: Price[] = [];
  if (!choice.effect) return prices;
  for (const [stat, resource] of [['health', 'здоровья'], ['sanity', 'рассудка']] as const) {
    const field = `${stat}Delta` as const;
    if ((choice.effect[field] ?? 0) >= 0) continue;
    const pass = resolveSkillChoice(choice, true).effect?.[field] ?? 0;
    const fail = resolveSkillChoice(choice, false).effect?.[field] ?? 0;
    const format = (n: number) => n < 0 ? '−' + Math.abs(n) : n > 0 ? '+' + n : '0';
    const label = pass === fail
      ? `${format(pass)} ${resource}`
      : `${format(pass)} ${resource} при успехе, ${format(fail)} при провале`;
    prices.push({ stat, label });
  }
  return prices;
}
