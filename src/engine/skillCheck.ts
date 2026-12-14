import type { ChoiceEffect, HeroAttributes, SceneChoice, SkillCheck } from '../types';

/** Explicit dice, shared by live checks and state-space replay. A natural 1/20
 * is not a special case: the game uses the unmodified d20 + ability modifier. */
export function passesCheck(
  check: Pick<SkillCheck, 'attribute' | 'dc'>,
  attributes: HeroAttributes,
  roll: number
): boolean {
  if (!Number.isInteger(roll) || roll < 1 || roll > 20) throw new RangeError('d20: 1..20');
  return roll + Math.floor(((attributes?.[check.attribute] ?? 10) - 10) / 2) >= check.dc;
}

/** Preserve the game's legacy text-only failure penalties. New content should
 * provide failEffect explicitly. This never mutates the source SceneChoice. */
function failureEffect(check: SkillCheck): ChoiceEffect {
  if (check.failEffect) return check.failEffect;
  const hp = check.failMessage?.match(/-(\d+)\s*(?:HP|хп|ОЗ|здоровь)/i);
  const sanity = check.failMessage?.match(/-(\d+)\s*(?:рассуд|sanity)/i);
  const effect: ChoiceEffect = {};
  if (hp) effect.healthDelta = -Number(hp[1]);
  else if (!check.failTargetSceneId) effect.healthDelta = -10;
  if (sanity) effect.sanityDelta = -Number(sanity[1]);
  return effect;
}

/** Scalar outcome overrides the common effect. Rewards and flags accumulate. */
export function resolveSkillChoice(choice: SceneChoice, success: boolean): SceneChoice {
  const check = choice.skillCheck;
  if (!check) return choice;
  const base = choice.effect ?? {};
  const outcome = success ? (check.passEffect ?? {}) : failureEffect(check);
  const effect: ChoiceEffect = { ...base, ...outcome };
  for (const key of ['flagsSet', 'flagsUnset'] as const) {
    const flags = new Set([...(base[key] ?? []), ...(outcome[key] ?? [])]);
    if (flags.size) effect[key] = [...flags];
  }
  if (base.itemsAdded || outcome.itemsAdded)
    effect.itemsAdded = [...(base.itemsAdded ?? []), ...(outcome.itemsAdded ?? [])];
  if (base.itemsRemoved || outcome.itemsRemoved)
    effect.itemsRemoved = [...(base.itemsRemoved ?? []), ...(outcome.itemsRemoved ?? [])];
  effect.notification = outcome.notification || (success
    ? check.passMessage || 'Проверка пройдена успешно!'
    : check.failMessage || 'Проверка провалена, но сюжет продолжается!');
  return {
    ...choice,
    skillCheck: undefined,
    targetSceneId: (success ? check.passTargetSceneId : check.failTargetSceneId) || choice.targetSceneId,
    effect,
  };
}
