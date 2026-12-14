import type { ChoiceCondition, GameSaveState, ReactivePage, WorldModule } from '../src/types';
import { resolveSkillChoice } from '../src/engine/skillCheck';

/** An optimistic distance field is only a way to schedule concrete expansions.
 * No edge or reward from this graph is accepted as evidence by the explorer. */
function distances(world: WorldModule) {
  const backward = new Map<string, Set<string>>();
  const sources = new Map<string, Set<string>>();
  const scoreCache = new Map<string, Map<string, number>>();
  function add(map: Map<string, Set<string>>, id: string, value: string) {
    if (!map.has(id)) map.set(id, new Set());
    map.get(id)!.add(value);
  }
  for (const scene of Object.values(world.scenes)) {
    for (const c of scene.choices) {
      for (const result of c.skillCheck ? [resolveSkillChoice(c, true), resolveSkillChoice(c, false)] : [c]) {
        add(backward, result.targetSceneId, scene.id);
        const e = result.effect;
        for (const flag of e?.flagsSet ?? []) add(sources, '+' + flag, scene.id);
        for (const flag of e?.flagsUnset ?? []) add(sources, '-' + flag, scene.id);
        for (const item of e?.itemsAdded ?? []) add(sources, 'i:' + item.id, scene.id);
        // A relationship reward paid *after* entering a terminal cannot
        // supply the trust needed to open that very choice (or another).
        if (world.scenes[result.targetSceneId]?.isEnding) continue;
        if ((e?.relationshipDelta ?? 0) > 0) add(sources, 'trust+', scene.id);
        if ((e?.relationshipDelta ?? 0) < 0) add(sources, 'trust-', scene.id);
      }
    }
    for (const h of scene.hotspots ?? []) {
      if (h.rewardFlag) add(sources, '+' + h.rewardFlag, scene.id);
      if (h.rewardItem) add(sources, 'i:' + h.rewardItem.id, scene.id);
    }
  }
  return (key: string) => {
    const cached = scoreCache.get(key);
    if (cached) return cached;
    const queue = key.startsWith('scene:') ? [key.slice(6)] : [...(sources.get(key) ?? [])];
    const dist = new Map(queue.map(id => [id, 0]));
    for (let i = 0; i < queue.length; i++) {
      for (const from of backward.get(queue[i]) ?? []) {
        if (dist.has(from)) continue;
        dist.set(from, dist.get(queue[i])! + 1);
        queue.push(from);
      }
    }
    scoreCache.set(key, dist);
    return dist;
  };
}

type Predicate = (s: GameSaveState) => boolean;
interface Goal {
  key: string;
  priority: number;
  score: (s: GameSaveState) => number;
}

export function guideGoals(world: WorldModule, target?: string): Goal[] {
  const field = distances(world);
  const goals: Goal[] = [];
  function addGoal(key: string, scene: string, condition: ChoiceCondition & Partial<ReactivePage>, priority: number, entry?: ChoiceCondition & Partial<ReactivePage>) {
    const destination = field('scene:' + scene);
    const needs: Array<{ met: Predicate; suppliers: Map<string, number>[] }> = [];
    function need(met: Predicate, ...names: string[]) {
      needs.push({ met, suppliers: names.map(field) });
    }
    for (const c of [condition, entry]) {
      if (!c) continue;
      for (const id of [...(c.hasItemsAll ?? []), ...(c.hasItem ? [c.hasItem] : [])])
        need(s => s.inventory.some(i => i.id === id && i.quantity > 0), 'i:' + id);
      for (const flag of c.requiredFlags ?? []) need(s => !!s.flags[flag], '+' + flag);
      for (const flag of c.forbiddenFlags ?? []) need(s => !s.flags[flag], '-' + flag);
      if (c.anyFlags?.length) need(s => c.anyFlags!.some(f => !!s.flags[f]), ...c.anyFlags.map(f => '+' + f));
      if (c.minRelationship !== undefined) need(s => s.companionRelationship >= c.minRelationship!, 'trust+');
      if (c.maxRelationship !== undefined) need(s => s.companionRelationship <= c.maxRelationship!, 'trust-');
    }
    goals.push({
      key, priority: priority + needs.length,
      score(s) {
        const d = destination.get(s.currentSceneId);
        if (d === undefined) return Infinity;
        let unmet = 0, nearest = Infinity, sum = 0;
        for (const req of needs) {
          if (req.met(s)) continue;
          let distance = Infinity;
          for (const values of req.suppliers)
            distance = Math.min(distance, values.get(s.currentSceneId) ?? Infinity);
          if (!Number.isFinite(distance)) return Infinity;
          nearest = Math.min(nearest, distance);
          sum += distance;
          unmet++;
        }
        // Do not home in on the locked door if a key must be fetched first.
        return unmet === 0 ? d * 10 : unmet * 1000 + nearest * 20 + sum;
      },
    });
  }
  if (target) addGoal('scene:' + target, target, {}, 200);
  for (const scene of Object.values(world.scenes)) {
    for (const c of scene.choices) if (c.condition) {
      const ending = world.scenes[c.targetSceneId]?.isEnding;
      const weight = target === c.targetSceneId ? 300 : ending ? 80 : 40;
      addGoal(scene.id + '/choice/' + c.id, scene.id, c.condition, weight);
    }
    for (const h of scene.hotspots ?? []) if (h.requiredItem || h.requiredFlag)
      addGoal(scene.id + '/hotspot/' + h.id, scene.id, {
        hasItem: h.requiredItem, requiredFlags: h.requiredFlag ? [h.requiredFlag] : [],
      }, 30);
    for (const [i, p] of (scene.reactivePages ?? []).entries()) {
      // A late memory needs both the early event and a legal route through
      // the final gate. Rank that conjunction instead of running to the
      // nearest (often locked) entrance. The engine is still the sole judge.
      if (scene.isEnding) {
        for (const from of Object.values(world.scenes)) for (const c of from.choices)
          if (c.targetSceneId === scene.id || c.skillCheck?.passTargetSceneId === scene.id ||
            c.skillCheck?.failTargetSceneId === scene.id)
            addGoal(scene.id + '#' + i, from.id, p, 5, c.condition);
      } else addGoal(scene.id + '#' + i, scene.id, p, 10);
    }
  }
  return goals.sort((a, b) => b.priority - a.priority);
}
