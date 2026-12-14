/**
 * Browser-safe. Shared by the dev worker and CLI. Nothing here opens a slot,
 * mutates a world, calls an AI service or accepts a jump as a proof of reachability.
 */
import type { GameSaveState, SkillCheck, WorldModule } from '../src/types';
import { applyChoice, canMakeChoice, createInitialState, inspectSceneHotspot, useItemDirectly } from '../src/engine/gameEngine';
import { getChoiceRoll, recordChoiceRoll } from '../src/engine/choiceRolls';
import { canInspectHotspot } from '../src/engine/hotspotAvailability';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';
import { guideGoals } from './storyGuidance';
import { analyseVitals, type VitalAnalysis } from './storyVitals';
import { isReactivePageActive } from '../src/engine/pages';
import { isCodexEntryUnlocked } from '../src/data/codexData';

export interface Step {
  scene: string;
  kind: 'choice' | 'hotspot' | 'item';
  id: string;
  roll?: number;
  /** Actual destination, including automatic death redirects. */
  to: string;
}
interface Transition { step: Step; state: GameSaveState }
type Check = Pick<SkillCheck, 'attribute' | 'dc'>;
type Action = Omit<Step, 'to'>;

function spotRoll(state: GameSaveState, id: string) {
  return state.choiceRolls?.[state.currentSceneId + '::spot:' + id];
}

function validRoll(check: Check | undefined, roll: number | undefined, saved?: number): boolean {
  if (!check) return roll === undefined;
  return roll !== undefined && Number.isInteger(roll) && roll >= 1 && roll <= 20
    && (saved === undefined || saved === roll);
}

// Only the binary outcome affects game logic. Keep a real d20 representative for
// each nonempty outcome class. A previously rolled check has exactly one result.
function rolls(check: Check | undefined, state: GameSaveState, saved?: number): Array<number | undefined> {
  if (!check) return [undefined];
  if (saved !== undefined) return [saved];
  return passesCheck(check, state.attributes, 1) === passesCheck(check, state.attributes, 20)
    ? [1] : [1, 20];
}

function transition(world: WorldModule, state: GameSaveState, action: Action): Transition | null {
  const { scene, kind, id, roll } = action;
  if (state.worldId !== world.id || state.currentSceneId !== scene) return null;
  const node = world.scenes[scene];
  if (!node || node.isEnding) return null;
  let next: GameSaveState;
  if (kind === 'choice') {
    const choice = node.choices.find(c => c.id === id);
    if (!choice || !canMakeChoice(choice, state, world).allowed
      || !validRoll(choice.skillCheck, roll, getChoiceRoll(state, choice))) return null;
    const resolved = choice.skillCheck
      ? resolveSkillChoice(choice, passesCheck(choice.skillCheck, state.attributes, roll!))
      : choice;
    if (!Object.hasOwn(world.scenes, resolved.targetSceneId)) return null;
    const recorded = choice.skillCheck ? recordChoiceRoll(state, choice, roll!) : state;
    next = applyChoice(world, resolved, recorded).nextState;
  } else if (kind === 'hotspot') {
    const spot = node.hotspots?.find(h => h.id === id);
    if (!spot || !canInspectHotspot(spot, state) || !validRoll(spot.check, roll, spotRoll(state, id))) return null;
    next = inspectSceneHotspot(spot, state, roll).nextState;
  } else if (kind === 'item' && roll === undefined) {
    next = useItemDirectly(world, id, state).nextState;
  } else {
    return null;
  }
  if (next === state) return null;
  return { step: { ...action, to: next.currentSceneId }, state: next };
}

function transitions(world: WorldModule, state: GameSaveState): Transition[] {
  const scene = state.currentSceneId;
  const node = world.scenes[scene];
  if (!node || node.isEnding) return [];
  const output: Transition[] = [];
  function add(kind: Step['kind'], id: string, roll?: number) {
    const child = transition(world, state, { scene, kind, id, ...(roll === undefined ? {} : { roll }) });
    if (child) output.push(child);
  }
  for (const c of node.choices)
    for (const r of rolls(c.skillCheck, state, getChoiceRoll(state, c))) add('choice', c.id, r);
  for (const h of node.hotspots ?? [])
    for (const r of rolls(h.check, state, spotRoll(state, h.id))) add('hotspot', h.id, r);
  for (const i of state.inventory) if (i.usable && i.useAction) add('item', i.id);
  return output;
}

export function availableSteps(world: WorldModule, state: GameSaveState): Step[] {
  return transitions(world, state).map(x => x.step);
}

/** A recorded 'to' is an assertion, never a command. Illegal and stale moves fail closed. */
export function stepRoute(world: WorldModule, state: GameSaveState, step: Step): GameSaveState | null {
  const result = transition(world, state, step);
  return result && result.step.to === step.to ? result.state : null;
}
export const applyStep = stepRoute;

export function replayRoute(world: WorldModule, route: readonly Step[]): GameSaveState {
  let state = createInitialState(world);
  for (const [i, step] of route.entries()) {
    const next = stepRoute(world, state, step);
    if (!next) throw new Error(`Invalid step ${i + 1} at ${state.currentSceneId}: ${step.id} → ${step.to}`);
    state = next;
  }
  return state;
}

function sortedRecord<T>(record: Record<string, T> | undefined) {
  return Object.keys(record ?? {}).sort().map(key => [key, record![key]]);
}

/**
 * Forward play only: timestamps, UI logs, thumbnails and rollback snapshots cannot
 * enable a forward action. Preserve LEFT scenes for Codex, plus the active scene,
 * charge counts and stack sizes, abilities, skill latches and quest/subquest states.
 * The search bounds, not truncation of quantity or HP, prevent infinite farming.
 */
export function stateKey(s: GameSaveState): string {
  return JSON.stringify([
    s.currentSceneId, s.stats, s.attributes, s.companionRelationship,
    Object.keys(s.flags).filter(id => s.flags[id]).sort(),
    s.inventory.map(i => [i.id, i.quantity, i.charges, i.usable, i.useAction]).sort(byId),
    s.quests.map(q => [q.id, q.status, q.subQuests.map(sq => [sq.id, sq.status]).sort(byId)]).sort(byId),
    sortedRecord(s.hotspotsStatus), sortedRecord(s.choiceRolls),
    [...new Set(s.history.at(-1) === s.currentSceneId ? s.history.slice(0, -1) : s.history)].sort(),
  ]);
}

function byId(a: unknown[], b: unknown[]): number {
  return String(a[0]) < String(b[0]) ? -1 : String(a[0]) > String(b[0]) ? 1 : 0;
}

export interface SearchOptions {
  /** Maximum number of expanded non-terminal normalized states per world. */
  maxStates?: number;
  /** Maximum length of a witness, including item uses and investigations. */
  maxDepth?: number;
  targetScene?: string;
}

interface SearchNode {
  scene: string;
  parent: number;
  depth: number;
  step?: Step;
  /** Dropped after expansion; ancestors are kept only as compact witness chains. */
  state?: GameSaveState;
  incoming: number[];
  terminal: boolean;
  expanded: boolean;
  hasExit: boolean;
}

interface Lane {
  priority: number[];
  normal: number[];
  pi: number;
  ni: number;
  turns: number;
  patterns: Set<string>;
}

export interface SearchResult {
  routes: Record<string, Step[]>;
  vitals: VitalAnalysis['bounds'];
  minimumObserved: { health: number; sanity: number };
  status: 'exhaustive' | 'bounded' | 'target-found';
  bounds: { maxStates: number; maxDepth: number };
  expanded: number;
  discovered: number;
  frontier: number;
  stoppedAtDepth: number;
  transitions: number;
  revisits: number;
  deduplicated: number;
  deepest: number;
  exploredByScene: Record<string, number>;
  /** Cases in which NO legal forward continuation reaches a terminal or unknown state. */
  traps: Array<{ scene: string; kind: 'dead-end' | 'closed-branch'; route: Step[]; blocked: string[] }>;
  uncovered: {
    scenes: string[];
    endings: string[];
    defeats: string[];
    choices: string[];
    hotspots: string[];
    reactivePages: string[];
    codex: string[];
    chapters: string[];
  };
  checks: Record<string, { pass: number; fail: number }>;
  rewardsOnRepeat: Array<{ scene: string; source: string; item: string; route: Step[] }>;
  codexFirstScene: Record<string, string>;
  acquiredItems: string[];
  questStates: string[];
}

/** Ranking only. Two states in the same lane are NEVER merged by this key.
 * Prioritize fresh sets of keys / evidence / relationship thresholds that may
 * make a previously locked edge traversable. Round-robin across scenes keeps
 * the first healing loop from eating the entire budget. */
function makeRanker(world: WorldModule) {
  const flags = new Set<string>();
  const items = new Set<string>();
  const relationships = new Set<number>();
  for (const scene of Object.values(world.scenes)) {
    for (const c of scene.choices) {
      const q = c.condition;
      if (!q) continue;
      for (const flag of [...(q.requiredFlags ?? []), ...(q.anyFlags ?? []), ...(q.forbiddenFlags ?? [])]) flags.add(flag);
      if (q.hasItem) items.add(q.hasItem);
      for (const id of q.hasItemsAll ?? []) items.add(id);
      if (q.minRelationship !== undefined) relationships.add(q.minRelationship);
    }
    for (const h of scene.hotspots ?? []) {
      if (h.requiredItem) items.add(h.requiredItem);
      if (h.requiredFlag) flags.add(h.requiredFlag);
    }
  }
  return (s: GameSaveState) => JSON.stringify([
    Object.keys(s.flags).filter(id => flags.has(id) && s.flags[id]).sort(),
    s.inventory.filter(i => items.has(i.id) && i.quantity > 0).map(i => i.id).sort(),
    [...relationships].filter(n => s.companionRelationship >= n),
    Math.floor(s.stats.sanity / 20), Math.floor(s.stats.health / 20),
  ]);
}

function bound(n: number | undefined, fallback: number): number {
  if (n === undefined) return fallback;
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Expected a non-negative integer limit.');
  return n;
}

export function searchWorld(world: WorldModule, options: SearchOptions = {}): SearchResult {
  const maxStates = bound(options.maxStates, 4000);
  const maxDepth = bound(options.maxDepth, 64);
  const scenes = Object.values(world.scenes);
  const nodes: SearchNode[] = [];
  const seen = new Map<string, number>();
  const lanes = new Map<string, Lane>();
  const rank = makeRanker(world);
  const { bounds: vitals, candidates } = analyseVitals(world);
  const minimumObserved = { health: world.initialStats.health, sanity: world.initialStats.sanity };
  const routes: Record<string, Step[]> = Object.create(null);
  const available = new Set<string>();
  const reactive = new Set<string>();
  const items = new Set<string>();
  const quests = new Set<string>();
  const checks: SearchResult['checks'] = Object.create(null);
  const codexFirstScene: Record<string, string> = Object.create(null);
  const repeated = new Map<string, SearchResult['rewardsOnRepeat'][number]>();
  const traps = new Map<string, SearchResult['traps'][number]>();
  const exploredByScene: Record<string, number> = Object.create(null);
  let expanded = 0, edges = 0, revisits = 0, deepest = 0, deduplicated = 0;
  let cursor = 0;

  function route(id: number): Step[] {
    const result: Step[] = [];
    while (id > 0) {
      result.push(nodes[id].step!);
      id = nodes[id].parent;
    }
    return result.reverse();
  }

  function discover(state: GameSaveState, parent: number, step?: Step) {
    const scene = state.currentSceneId;
    const terminal = !!world.scenes[scene]?.isEnding;
    minimumObserved.health = Math.min(minimumObserved.health, state.stats.health);
    minimumObserved.sanity = Math.min(minimumObserved.sanity, state.stats.sanity);
    // Once a terminal is reached there are no more forward decisions. Still
    // collect every observed Codex unlock and quest state before merging it.
    const key = terminal ? 'end:' + scene : stateKey(state);
    const prev = seen.get(key);
    if (prev !== undefined && !terminal) {
      nodes[prev].incoming.push(parent);
      deduplicated++;
      return prev;
    }
    for (const c of world.codex ?? []) {
      if (codexFirstScene[c.id] === undefined && isCodexEntryUnlocked(c, state)) codexFirstScene[c.id] = scene;
    }
    for (const q of state.quests) {
      quests.add(q.id + ':' + q.status);
      for (const sq of q.subQuests) quests.add(q.id + '/' + sq.id + ':' + sq.status);
    }
    for (const i of state.inventory) items.add(i.id);
    for (const [i, page] of (world.scenes[scene]?.reactivePages ?? []).entries())
      if (isReactivePageActive(page, state)) reactive.add(scene + '#' + i);
    if (prev !== undefined) {
      nodes[prev].incoming.push(parent);
      deduplicated++;
      return prev;
    }
    const depth = parent < 0 ? 0 : nodes[parent].depth + 1;
    deepest = Math.max(deepest, depth);
    const id = nodes.length;
    seen.set(key, id);
    nodes.push({
      scene, parent, step, depth, terminal, expanded: false, hasExit: false,
      state: terminal ? undefined : state, incoming: parent < 0 ? [] : [parent],
    });
    if (!routes[scene] || routes[scene].length > depth) routes[scene] = route(id);
    if (terminal || depth >= maxDepth) return id;
    let lane = lanes.get(scene);
    if (!lane) {
      lane = { priority: [], normal: [], pi: 0, ni: 0, turns: 0, patterns: new Set() };
      lanes.set(scene, lane);
    }
    const pattern = rank(state);
    (lane.patterns.has(pattern) ? lane.normal : lane.priority).push(id);
    lane.patterns.add(pattern);
    return id;
  }

  function dequeue(): number | undefined {
    const active = [...lanes.values()];
    for (let i = 0; i < active.length; i++) {
      const q = active[cursor++ % active.length];
      // Regular FIFO gets every fourth turn, even when novel routes keep arriving.
      if (q.pi < q.priority.length && (q.turns++ % 4 !== 3 || q.ni === q.normal.length))
        return q.priority[q.pi++];
      if (q.ni < q.normal.length) return q.normal[q.ni++];
    }
  }

  // Reserve at least half the budget for fair broad coverage. First, pursue
  // hard locks (e.g. three shards AND dialogue knowledge AND ally trust).
  // Guidance schedules the same queue; skipping a candidate here does not
  // discard it or authorize a synthetic route.
  function* guided() {
    const limit = Math.min(Math.floor(maxStates / 2), 450);
    // A lower-bound pass may suggest a damaging sequence. Let the regular
    // explorer expand it only as far as the real engine and the budget permit.
    for (const sequence of candidates) {
      if (expanded >= limit || !nodes.length) break;
      let state = createInitialState(world);
      for (const action of sequence) {
        const id = seen.get(stateKey(state));
        if (id === undefined || expanded >= limit || nodes[id].depth >= maxDepth) break;
        if (!nodes[id].expanded) yield id;
        const result = transition(world, state, action);
        if (!result || world.scenes[result.step.to]?.isEnding) break;
        state = result.state;
      }
    }
    for (const goal of guideGoals(world, options.targetScene)) {
      for (let attempt = 0; attempt < 48 && expanded < limit; attempt++) {
        if (available.has(goal.key) || reactive.has(goal.key)
          || (goal.key.startsWith('scene:') && routes[goal.key.slice(6)])) break;
        let best = -1, cost = Infinity;
        for (let id = 0; id < nodes.length; id++) {
          const n = nodes[id];
          if (!n.state || n.depth >= maxDepth) continue;
          const score = goal.score(n.state) + n.depth;
          if (score < cost) { best = id; cost = score; }
        }
        if (best < 0) break;
        yield best;
      }
    }
  }
  const scheduler = guided();

  function addTrap(nodeId: number, kind: 'dead-end' | 'closed-branch') {
    const { scene } = nodes[nodeId];
    const key = scene + ':' + kind;
    if (traps.has(key)) return;
    const witness = route(nodeId);
    const snapshot = replayRoute(world, witness);
    const blocked = world.scenes[scene].choices.filter(c => !canMakeChoice(c, snapshot, world).allowed)
      .map(c => c.id + ': ' + canMakeChoice(c, snapshot, world).reason);
    traps.set(key, { scene, kind, route: witness, blocked });
  }

  if (Object.hasOwn(world.scenes, world.startSceneId)) discover(createInitialState(world), -1);
  while (expanded < maxStates && !(options.targetScene && routes[options.targetScene])) {
    const guidedStep = scheduler.next();
    const id = guidedStep.done ? dequeue() : guidedStep.value;
    if (id === undefined) break;
    const node = nodes[id];
    if (node.expanded) continue;
    const state = node.state!;
    const scene = world.scenes[node.scene];
    node.state = undefined;
    node.expanded = true;
    expanded++;
    exploredByScene[node.scene] = (exploredByScene[node.scene] ?? 0) + 1;
    for (const { step, state: next } of transitions(world, state)) {
      edges++;
      node.hasExit = true;
      if (step.kind === 'choice' && state.history.includes(step.to)) revisits++;
      const actionId = step.scene + '/' + step.kind + '/' + step.id;
      available.add(actionId);
      if (step.roll !== undefined) {
        const check = step.kind === 'choice'
          ? scene.choices.find(c => c.id === step.id)!.skillCheck!
          : scene.hotspots!.find(h => h.id === step.id)!.check!;
        const row = checks[actionId] ??= { pass: 0, fail: 0 };
        row[passesCheck(check, state.attributes, step.roll) ? 'pass' : 'fail']++;
      }
      if (step.kind === 'choice' && state.history.lastIndexOf(step.scene, state.history.length - 2) >= 0) {
        for (const i of next.inventory) {
          const old = state.inventory.find(prev => prev.id === i.id);
          const k = actionId + '/' + i.id;
          if ((old?.quantity ?? 0) >= i.quantity || repeated.has(k)) continue;
          const path = route(id);
          if (path.some(s => s.id === step.id && s.scene === step.scene && s.kind === 'choice'))
            repeated.set(k, { scene: step.scene, source: step.id, item: i.id, route: [...path, step] });
        }
      }
      discover(next, id, step);
    }
    if (!node.hasExit) addTrap(id, 'dead-end');
  }

  // Propagate "can reach an ending OR an unknown frontier" backwards. Only
  // expanded states with no such path are reported as locked forward branches.
  const safe = new Set<number>();
  const stack: number[] = [];
  let frontier = 0, stoppedAtDepth = 0;
  for (const [id, node] of nodes.entries()) {
    if (!node.expanded) {
      stack.push(id);
      if (!node.terminal) {
        frontier++;
        if (node.depth >= maxDepth) stoppedAtDepth++;
      }
    }
  }
  while (stack.length) {
    const id = stack.pop()!;
    if (safe.has(id)) continue;
    safe.add(id);
    for (const predecessor of nodes[id].incoming) stack.push(predecessor);
  }
  for (const [id, node] of nodes.entries()) if (!safe.has(id) && node.hasExit) addTrap(id, 'closed-branch');

  const endings = scenes.filter(s => s.isEnding && !routes[s.id]);
  const isDefeat = (s: typeof scenes[number]) => s.endingType === 'defeat_health' || s.endingType === 'defeat_sanity';
  return {
    routes, vitals, minimumObserved, expanded, discovered: nodes.length, frontier, stoppedAtDepth, transitions: edges, revisits, deduplicated,
    deepest, exploredByScene, bounds: { maxStates, maxDepth },
    status: !frontier && nodes.length ? 'exhaustive'
      : options.targetScene && routes[options.targetScene] ? 'target-found' : 'bounded',
    traps: [...traps.values()],
    uncovered: {
      scenes: scenes.filter(s => !s.isEnding && !routes[s.id]).map(s => s.id),
      endings: endings.filter(s => !isDefeat(s)).map(s => s.id),
      defeats: endings.filter(isDefeat).map(s => s.id),
      choices: scenes.flatMap(s => s.choices.filter(c => !available.has(s.id + '/choice/' + c.id)).map(c => s.id + '/' + c.id)),
      hotspots: scenes.flatMap(s => (s.hotspots ?? []).filter(h => !available.has(s.id + '/hotspot/' + h.id)).map(h => s.id + '/' + h.id)),
      reactivePages: scenes.flatMap(s => (s.reactivePages ?? []).map((_, i) => s.id + '#' + i).filter(id => !reactive.has(id))),
      codex: (world.codex ?? []).filter(c => codexFirstScene[c.id] === undefined).map(c => c.id),
      chapters: (world.chapters ?? []).filter(c =>
        !routes[c.startSceneId] && !c.alternateStartSceneIds?.some(id => !!routes[id])).map(c => c.id),
    },
    checks, rewardsOnRepeat: [...repeated.values()], codexFirstScene,
    acquiredItems: [...items].sort(), questStates: [...quests].sort(),
  };
}
