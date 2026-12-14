import type { Item, WorldModule } from '../src/types';
import { allItems, outcomes } from './storyDefinitions';

type Vital = 'health' | 'sanity';
type Hint = { scene: string; kind: 'choice'; id: string; roll?: number };
interface Minimum {
  /** A lower bound, NOT a claim that the value is attained. null = no proof. */
  lowerBound: number | null;
  contexts: number;
  optionalDamage: number | null;
}
export interface VitalAnalysis {
  bounds: Record<Vital, Minimum>;
  /** Optimistic candidates, never to be published as routes without a real replay. */
  candidates: Hint[][];
}

/**
 * Auxiliary abstract search. Remove positive prerequisites and forced endings on
 * zero, allow either outcome even on a repeat, and keep only flags which can CLOSE
 * an edge. Ignoring extra flags from optional investigations can only open edges.
 * At identical (scene, blocked flags) the smaller vital value dominates the larger
 * because clamped addition is monotone. A positive fixed-point minimum rules out
 * automatic defeat by this stat. Zero alone proves nothing about reachability.
 */
export function analyseVitals(world: WorldModule): VitalAnalysis {
  const scenes = Object.values(world.scenes);
  const items = allItems(world);

  const graph = new Map(scenes.map(s => [s.id, s.isEnding ? [] : s.choices.flatMap(c =>
    outcomes(c).map((outcome, i) => ({
      outcome,
      hint: { scene: s.id, kind: 'choice' as const, id: c.id, ...(c.skillCheck ? { roll: i ? 1 : 20 } : {}) },
    })),
  )]));
  const candidates: Hint[][] = [];
  const unsupported = !graph.has(world.startSceneId) || items.some(i => i.useAction?.targetSceneId) ||
    [...graph.values()].some(list => list.some(e => !graph.has(e.outcome.targetSceneId)));

  // A past lock matters only while a future choice can still test it. Propagate
  // those tests backwards to avoid enumerating every combination of old locks.
  const relevant = new Map(scenes.map(s =>
    [s.id, new Set(s.choices.flatMap(c => c.condition?.forbiddenFlags ?? []))]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [from, edges] of graph) {
      const flags = relevant.get(from)!;
      for (const { outcome } of edges) {
        for (const id of relevant.get(outcome.targetSceneId) ?? []) {
          if (flags.has(id) || outcome.effect?.flagsSet?.includes(id) || outcome.effect?.flagsUnset?.includes(id)) continue;
          flags.add(id);
          changed = true;
        }
      }
    }
  }

  function canReturn(start: string): boolean {
    const stack = [start];
    const seen = new Set<string>();
    while (stack.length) {
      const current = stack.pop()!;
      if (seen.has(current)) continue;
      seen.add(current);
      for (const { outcome } of graph.get(current) ?? []) {
        if (outcome.targetSceneId === start) return true;
        stack.push(outcome.targetSceneId);
      }
    }
    return false;
  }

  // Deduct a generous damage allowance for optional sources at the very end.
  // Healing clamped at the cap cannot amplify damage taken earlier. A hotspot
  // grants its reward at most once. Stack variants may retain the first effect,
  // so charge the worst damage of any same-ID item against every available copy.
  function optionalDamage(stat: Vital): number | null {
    const key = stat === 'health' ? 'healthDelta' : 'sanityDelta';
    const worst = new Map<string, number>();
    for (const item of items) {
      const use = item.useAction;
      if (!use || (use[key] ?? 0) >= 0) continue;
      if (!use.consumedOnUse || item.charges !== undefined) return null;
      worst.set(item.id, Math.max(worst.get(item.id) ?? 0, -use[key]!));
    }
    const cost = (list: Item[] = []) => list.reduce((n, i) => n + (worst.get(i.id) ?? 0) * i.quantity, 0);
    let total = cost(world.initialInventory);
    for (const scene of scenes) {
      for (const h of scene.hotspots ?? []) {
        total += Math.max(0, -(stat === 'health' ? h.rewardHealth ?? 0 : h.rewardSanity ?? 0));
        if (h.rewardItem) total += cost([h.rewardItem]);
      }
      const amount = Math.max(0, ...(graph.get(scene.id) ?? []).map(e => cost(e.outcome.effect?.itemsAdded)));
      if (amount > 0 && canReturn(scene.id)) return null;
      total += amount;
    }
    return Number.isFinite(total) ? total : null;
  }

  function analyse(stat: Vital): Minimum {
    const damage = optionalDamage(stat);
    const best = new Map<string, number>();
    const result = (value: number | null): Minimum => ({
      contexts: best.size, optionalDamage: damage,
      lowerBound: value === null || damage === null ? null : Math.max(0, value - damage),
    });
    const maximum = stat === 'health' ? world.initialStats.maxHealth : world.initialStats.maxSanity;
    const initial = world.initialStats[stat];
    if (unsupported || !Number.isFinite(maximum) || !(initial > 0 && initial <= maximum)) return result(null);
    const key = stat === 'health' ? 'healthDelta' : 'sanityDelta';
    type Node = { id: string; flags: string[]; value: number; via?: Hint; parent?: Node };
    const queue: Node[] = [{ id: world.startSceneId, flags: [], value: initial }];
    let minimum = initial;
    for (let i = 0; i < queue.length; i++) {
      if (queue.length > 30000) return result(null);
      const n = queue[i];
      const signature = JSON.stringify([n.id, n.flags]);
      if ((best.get(signature) ?? Infinity) <= n.value) continue;
      best.set(signature, n.value);
      minimum = Math.min(minimum, n.value);
      if (minimum <= 0) {
        const path: Hint[] = [];
        for (let cursor = n; cursor.via; cursor = cursor.parent!) path.push(cursor.via);
        candidates.push(path.reverse());
        break;
      }
      for (const { outcome, hint } of graph.get(n.id)!) {
        if (outcome.condition?.forbiddenFlags?.some(f => n.flags.includes(f))) continue;
        const restricted = relevant.get(outcome.targetSceneId)!;
        const flags = new Set(n.flags.filter(f => restricted.has(f)));
        for (const f of outcome.effect?.flagsSet ?? []) if (restricted.has(f)) flags.add(f);
        for (const f of outcome.effect?.flagsUnset ?? []) flags.delete(f);
        const delta = outcome.effect?.[key] ?? 0;
        if (!Number.isFinite(delta)) return result(null);
        queue.push({ id: outcome.targetSceneId, flags: [...flags].sort(), parent: n, via: hint,
          value: Math.max(0, Math.min(maximum, n.value + delta)) });
      }
    }
    return result(minimum);
  }
  return { bounds: { health: analyse('health'), sanity: analyse('sanity') }, candidates };
}
