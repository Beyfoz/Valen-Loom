import type {
  ChoiceCondition, ChoiceEffect, Item, ReactivePage, SceneChoice, SkillCheck, WorldModule,
} from '../src/types';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';

export interface Diagnostic {
  level: 'error' | 'warning';
  code: string;
  source: string;
  message: string;
}

// A scene without common prose is safe only when a nonempty page is
// unconditionally readable, or pure opposite checks on one flag cover
// both outcomes. Do not treat item, trust, or compound gates as exhaustive.
export function hasGuaranteedSceneText(narrative: string[], reactive: ReactivePage[] = []): boolean {
  if (narrative.some(text => text.trim())) return true;
  const shown = new Set<string>();
  const hidden = new Set<string>();
  for (const page of reactive) {
    if (!page.text.trim() || page.anyFlags?.length || page.hasItem ||
        page.hasItemsAll?.length || page.minRelationship !== undefined ||
        page.maxRelationship !== undefined) continue;
    const required = page.requiredFlags ?? [];
    const forbidden = page.forbiddenFlags ?? [];
    if (!required.length && !forbidden.length) return true;
    if (required.length === 1 && !forbidden.length) shown.add(required[0]);
    if (forbidden.length === 1 && !required.length) hidden.add(forbidden[0]);
  }
  return [...shown].some(flag => hidden.has(flag));
}

export function outcomes(choice: SceneChoice) {
  return choice.skillCheck
    ? [resolveSkillChoice(choice, true), resolveSkillChoice(choice, false)]
    : [choice];
}

export function allItems(world: WorldModule): Item[] {
  return [
    ...world.initialInventory,
    ...Object.values(world.scenes).flatMap(scene => [
      ...(scene.hotspots ?? []).flatMap(h => h.rewardItem ? [h.rewardItem] : []),
      ...scene.choices.flatMap(c => outcomes(c).flatMap(result => result.effect?.itemsAdded ?? [])),
    ]),
  ];
}

/**
 * Conservative interval: ignore locks, consider BOTH d20 branches, allow
 * every potential item teleport everywhere, never subtract for death. If even
 * this over-approximation cannot grant enough trust, a line really is blocked.
 * No generated bridge through an artificial dev preset or a foreign save.
 */
export function trustEnvelope(world: WorldModule): Map<string, { min: number; max: number }> {
  const ranges = new Map<string, { min: number; max: number }>();
  const queue: string[] = [];
  const jumpTargets = new Set(allItems(world).flatMap(i => i.useAction?.targetSceneId ? [i.useAction.targetSceneId] : []));
  function offer(scene: string, lo: number, hi: number) {
    if (!Object.hasOwn(world.scenes, scene)) return;
    const prev = ranges.get(scene);
    const min = Math.max(-10, Math.min(10, Math.min(lo, prev?.min ?? Infinity)));
    const max = Math.min(10, Math.max(-10, Math.max(hi, prev?.max ?? -Infinity)));
    if (prev && prev.min === min && prev.max === max) return;
    ranges.set(scene, { min, max });
    queue.push(scene);
  }
  offer(world.startSceneId, 0, 0);
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i];
    const scene = world.scenes[id];
    if (scene.isEnding) continue;
    const { min, max } = ranges.get(id)!;
    for (const to of jumpTargets) offer(to, min, max);
    for (const c of scene.choices.flatMap(outcomes)) {
      const d = c.effect?.relationshipDelta ?? 0;
      // Invalid data is reported separately. Integer increments bound this pass.
      if (!Number.isInteger(d)) offer(c.targetSceneId, -10, 10);
      else offer(c.targetSceneId, min + d, max + d);
    }
  }
  return ranges;
}

/** Positive prerequisites only. Union possible supplies at a point, never
 * spend items and ignore negative locks and stat thresholds. This deliberately
 * admits mutually exclusive histories; absence even here rules out a key
 * hidden behind its own door. A positive result is NOT a concrete witness. */
function supplyEnvelope(world: WorldModule): Map<string, Set<string>> {
  const possible = new Map<string, Set<string>>();
  const queue: string[] = [];
  const jumps = allItems(world).filter(i => i.useAction?.targetSceneId);
  function offer(id: string, facts: Iterable<string>, extras: string[] = []) {
    if (!Object.hasOwn(world.scenes, id)) return;
    const previous = possible.get(id);
    const target = previous ?? new Set<string>();
    const size = target.size;
    for (const x of facts) target.add(x);
    for (const x of extras) target.add(x);
    if (!previous || target.size !== size) {
      possible.set(id, target);
      queue.push(id);
    }
  }
  offer(world.startSceneId, world.initialInventory.map(i => 'item:' + i.id));
  for (let i = 0; i < queue.length; i++) {
    const id = queue[i], scene = world.scenes[id], facts = possible.get(id)!;
    if (scene.isEnding) continue;
    const item = (x: string) => facts.has('item:' + x);
    const flag = (x: string) => facts.has('flag:' + x);
    for (const h of scene.hotspots ?? []) {
      if ((h.requiredFlag && !flag(h.requiredFlag)) || (h.requiredItem && !item(h.requiredItem))) continue;
      if (h.rewardFlag) offer(id, ['flag:' + h.rewardFlag]);
      if (h.rewardItem) offer(id, ['item:' + h.rewardItem.id]);
    }
    for (const jump of jumps) if (item(jump.id)) offer(jump.useAction!.targetSceneId!, facts);
    for (const c of scene.choices) {
      const q = c.condition;
      if ((q?.hasItem && !item(q.hasItem)) || q?.hasItemsAll?.some(x => !item(x)) ||
        q?.requiredFlags?.some(x => !flag(x)) || (q?.anyFlags?.length && !q.anyFlags.some(flag))) continue;
      for (const r of outcomes(c)) offer(r.targetSceneId, facts, [
        ...(r.effect?.itemsAdded ?? []).map(i => 'item:' + i.id),
        ...(r.effect?.flagsSet ?? []).map(f => 'flag:' + f),
      ]);
    }
  }
  return possible;
}

export function inspectDefinitions(world: WorldModule): Diagnostic[] {
  const issues: Diagnostic[] = [];
  const report = (level: Diagnostic['level'], code: string, source: string, message: string) =>
    issues.push({ level, code, source, message });
  const error = (code: string, source: string, message: string) => report('error', code, source, message);
  const warn = (code: string, source: string, message: string) => report('warning', code, source, message);
  const scenes = Object.values(world.scenes);
  const sceneIds = new Set(Object.keys(world.scenes));
  const items = allItems(world);
  const itemIds = new Set(items.map(i => i.id));
  const codexIds = new Set(world.codex?.map(e => e.id));
  const ranges = trustEnvelope(world);
  const supplies = supplyEnvelope(world);
  const flags = new Set<string>();
  function idCheck(where: string, ids: string[]) {
    const seen = new Set<string>();
    for (const id of ids) {
      if (!id?.trim() || Object.hasOwn(Object.prototype, id)) error('invalid-id', where, String(id));
      else if (seen.has(id)) error('duplicate-id', where, id);
      seen.add(id);
    }
  }
  function needsFlag(where: string, id: string, critical: boolean) {
    if (!id?.trim() || Object.hasOwn(Object.prototype, id)) error('invalid-flag', where, String(id));
    else if (!flags.has(id)) (critical ? error : warn)('unknown-flag', where, id);
  }
  function needsItem(where: string, id: string) {
    if (!itemIds.has(id)) error('unknown-item', where, id);
  }
  function checkGate(where: string, scene: string, c: ChoiceCondition & Partial<ReactivePage>) {
    const forbidden = new Set(c.forbiddenFlags);
    for (const flag of c.requiredFlags ?? []) {
      needsFlag(where, flag, true);
      if (forbidden.has(flag)) error('contradictory-flag', where, flag);
    }
    for (const f of forbidden) needsFlag(where, f, false);
    for (const f of c.anyFlags ?? []) needsFlag(where, f, false);
    if (c.anyFlags?.length && c.anyFlags.every(f => forbidden.has(f) || !flags.has(f)))
      error('impossible-any-flags', where, c.anyFlags.join(', '));
    if (c.hasItem) needsItem(where, c.hasItem);
    for (const i of c.hasItemsAll ?? []) needsItem(where, i);
    const possible = supplies.get(scene);
    if (possible && !world.scenes[scene]?.isEnding) {
      for (const i of [...(c.hasItem ? [c.hasItem] : []), ...(c.hasItemsAll ?? [])])
        if (itemIds.has(i) && !possible.has('item:' + i)) error('item-behind-gate', where, i);
      for (const f of c.requiredFlags ?? [])
        if (flags.has(f) && !possible.has('flag:' + f)) error('flag-behind-gate', where, f);
      if (c.anyFlags?.length && !c.anyFlags.some(f => possible.has('flag:' + f)))
        error('flags-behind-gate', where, c.anyFlags.join(', '));
    }
    const interval = ranges.get(scene);
    const lower = Math.max(interval?.min ?? -10, c.minRelationship ?? -10);
    const upper = Math.min(interval?.max ?? 10, c.maxRelationship ?? 10);
    if (lower > upper) error('impossible-trust', where,
      `Доступно не шире [${interval?.min ?? -10}; ${interval?.max ?? 10}], требуется [${c.minRelationship ?? -10}; ${c.maxRelationship ?? 10}]`);
    if ((c.minHealth ?? 0) > world.initialStats.maxHealth || (c.minSanity ?? 0) > world.initialStats.maxSanity)
      error('impossible-stats', where, 'Порог выше максимума');
  }
  function checkEffect(where: string, e: ChoiceEffect | undefined) {
    if (!e) return;
    for (const id of e.itemsRemoved ?? []) needsItem(where, id);
    for (const f of e.flagsSet ?? []) {
      if (!f?.trim() || Object.hasOwn(Object.prototype, f)) error('invalid-flag', where, String(f));
      if (e.flagsUnset?.includes(f)) error('contradictory-effect', where, f);
    }
    for (const f of e.flagsUnset ?? []) needsFlag(where, f, false);
    for (const d of [e.relationshipDelta, e.healthDelta, e.sanityDelta])
      if (d !== undefined && !Number.isFinite(d)) error('invalid-effect', where, 'Изменение не является числом');
    const update = e.questUpdate;
    if (update) {
      const q = world.initialQuests.find(q => q.id === update.questId);
      if (!q) error('unknown-quest', where, update.questId);
      else if (update.subQuestId && !q.subQuests.some(sq => sq.id === update.subQuestId))
        error('unknown-subquest', where, update.subQuestId);
    }
  }
  function checkDie(where: string, check: Pick<SkillCheck, 'attribute' | 'dc'>) {
    if (!Object.hasOwn(world.initialAttributes, check.attribute) || !Number.isSafeInteger(check.dc)) {
      error('invalid-d20', where, String(check.attribute) + '/' + check.dc);
    } else if (passesCheck(check, world.initialAttributes, 1) === passesCheck(check, world.initialAttributes, 20)) {
      warn('constant-d20', where, 'Успех или провал невозможен на всех 20 гранях');
    }
  }

  idCheck('scenes', scenes.map(s => s.id));
  idCheck('hotspots', scenes.flatMap(s => (s.hotspots ?? []).map(h => h.id)));
  idCheck('codex', (world.codex ?? []).map(e => e.id));
  idCheck('chapters', (world.chapters ?? []).map(c => c.id));
  idCheck('chapterStarts', (world.chapters ?? []).flatMap(c => [c.startSceneId, ...(c.alternateStartSceneIds ?? [])]));
  idCheck('endings', (world.endingsList ?? []).map(e => e.id));
  idCheck('initialInventory', world.initialInventory.map(i => i.id));
  idCheck('quests', world.initialQuests.map(q => q.id));
  for (const q of world.initialQuests) idCheck(q.id + '/subquests', q.subQuests.map(s => s.id));
  for (const [id, s] of Object.entries(world.scenes)) {
    if (id !== s.id) error('scene-key-mismatch', id, s.id);
    // Choice IDs are namespaced by scene; hotspot status is keyed globally.
    idCheck(id + '/choices', s.choices.map(c => c.id));
    if (s.endingType && !s.isEnding) error('missing-terminal-flag', id, s.endingType);
    if (s.isEnding && s.choices.length) warn('choices-after-ending', id, 'Интерфейс скрывает выборы в финале');
    if (!hasGuaranteedSceneText(s.narrative ?? [], s.reactivePages))
      error('empty-scene', id, 'Нет текста, гарантированного для всех состояний');
    for (const h of s.hotspots ?? []) if (h.rewardFlag) flags.add(h.rewardFlag);
    for (const c of s.choices.flatMap(outcomes))
      for (const f of c.effect?.flagsSet ?? []) flags.add(f);
  }
  for (const e of world.endingsList ?? []) {
    const node = world.scenes[e.id];
    if (node && (!node.isEnding || node.endingType !== e.endingType)) error('ending-mismatch', e.id, e.endingType);
  }
  for (const i of items) {
    if (!i.id?.trim() || !Number.isSafeInteger(i.quantity) || i.quantity <= 0 ||
      (i.charges !== undefined && (!Number.isSafeInteger(i.charges) || i.charges < 0 ||
        (i.maxCharges !== undefined && i.charges > i.maxCharges)))) error('invalid-item', i.id, 'Количество или заряды');
    if (i.codexId && !codexIds.has(i.codexId)) error('unknown-codex', i.id, i.codexId);
    if (i.useAction?.requiredSceneFlag) needsFlag(i.id, i.useAction.requiredSceneFlag, true);
    for (const id of [...(i.useAction?.applicableInScenes ?? []), ...(i.useAction?.targetSceneId ? [i.useAction.targetSceneId] : [])])
      if (!sceneIds.has(id)) error('unknown-item-scene', i.id, id);
  }
  for (const s of scenes) {
    for (const c of s.choices) {
      const where = s.id + '/' + c.id;
      if (c.condition) checkGate(where, s.id, c.condition);
      if (c.skillCheck) checkDie(where, c.skillCheck);
      for (const [i, outcome] of outcomes(c).entries())
        checkEffect(where + (c.skillCheck ? (i ? '/fail' : '/pass') : ''), outcome.effect);
    }
    for (const [i, p] of (s.reactivePages ?? []).entries())
      checkGate(s.id + '#' + i, s.id, p);
    for (const h of s.hotspots ?? []) {
      const where = s.id + '/' + h.id;
      if (h.requiredItem || h.requiredFlag) checkGate(where, s.id, {
        hasItem: h.requiredItem, requiredFlags: h.requiredFlag ? [h.requiredFlag] : [],
      });
      if (h.check) checkDie(where, h.check);
      if (h.codexId && !codexIds.has(h.codexId)) error('unknown-codex', where, h.codexId);
      if (![h.position.x, h.position.y].every(n => Number.isFinite(n) && n >= 0 && n <= 100))
        error('hotspot-offscreen', where, 'Ожидаются координаты от 0 до 100');
    }
  }
  for (const e of world.codex ?? []) {
    const triggers = [...(e.anyUnlockFlags ?? []), ...(e.unlockFlag ? [e.unlockFlag] : [])];
    for (const f of triggers) needsFlag(e.id, f, false);
    for (const id of [...(e.afterScenes ?? []), ...(e.relatedScenes ?? [])])
      if (!sceneIds.has(id)) error('unknown-codex-scene', e.id, id);
    for (const id of e.relatedItems ?? []) needsItem(e.id, id);
    if (!e.isStarter && !triggers.some(f => flags.has(f)) &&
      !e.afterScenes?.some(id => sceneIds.has(id) && !world.scenes[id].isEnding))
      error('codex-no-evidence', e.id, 'Нет достижимого источника знания');
  }
  return issues;
}
