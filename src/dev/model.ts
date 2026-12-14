import { createInitialState } from '../engine/gameEngine';
import type { GameSaveState, HeroAttribute, Item, SceneNode, WorldModule } from '../types';
import { WORLDS } from '../worlds';
import { stepRoute, type Step } from '../../scripts/storyTraversal';

export const MAX_TRACE = 500;
export const MAX_BYTES = 256 * 1024;
export const format = 'vaelen-lab/1';
export const slotKey = (worldId: string, slot: 'session' | 'A' | 'B' | 'C') =>
  `vaelen-lab:1:${worldId}:${slot}`;

export type LabAction =
  | Step
  | { kind: 'jump'; to: string }
  | { kind: 'flag'; id: string; value: boolean }
  | { kind: 'stat'; id: 'health' | 'sanity' | 'relationship' | HeroAttribute; value: number }
  | { kind: 'inventory'; id: string; value: boolean }
  | { kind: 'quest'; id: string; subId?: string; value: 'active' | 'completed' | 'failed' };

export interface Run {
  state: GameSaveState;
  trace: LabAction[];
  artificial: boolean;
}

export function start(world: WorldModule): Run {
  return { state: createInitialState(world), trace: [], artificial: false };
}

const catalogs = new WeakMap<WorldModule, { flags: string[]; items: Map<string, Item> }>();

/** Derive controls from the active story pack (including both sides of checks). */
export function catalog(world: WorldModule) {
  const cached = catalogs.get(world);
  if (cached) return cached;
  const items = new Map<string, Item>();
  const flags = new Set<string>();
  const add = (...ids: (string | undefined)[]) => {
    for (const id of ids) if (id && !Object.hasOwn(Object.prototype, id) && id !== 'prototype') flags.add(id);
  };
  const addItem = (item: Item) => {
    items.set(item.id, item);
    add(item.useAction?.requiredSceneFlag);
  };
  for (const item of world.initialInventory) addItem(item);
  for (const entry of world.codex ?? []) add(entry.unlockFlag, ...(entry.anyUnlockFlags ?? []));
  for (const scene of Object.values(world.scenes)) {
    for (const spot of scene.hotspots ?? []) {
      add(spot.requiredFlag, spot.rewardFlag);
      if (spot.rewardItem) addItem(spot.rewardItem);
    }
    for (const rule of [...(scene.reactivePages ?? []), ...scene.choices.map(c => c.condition)]) {
      if (rule) add(...(rule.requiredFlags ?? []), ...(rule.forbiddenFlags ?? []), ...(rule.anyFlags ?? []));
    }
    for (const c of scene.choices) {
      for (const effect of [c.effect, c.skillCheck?.passEffect, c.skillCheck?.failEffect]) {
        if (!effect) continue;
        add(...(effect.flagsSet ?? []), ...(effect.flagsUnset ?? []));
        for (const item of effect.itemsAdded ?? []) addItem(item);
      }
    }
  }
  const result = { flags: Array.from(flags).sort(), items };
  catalogs.set(world, result);
  return result;
}

export function statLimits(state: GameSaveState) {
  return {
    health: [1, state.stats.maxHealth], sanity: [1, state.stats.maxSanity],
    relationship: [-10, 10], strength: [1, 30], intellect: [1, 30],
    perception: [1, 30], charisma: [1, 30],
  } as const;
}

function check(condition: unknown, detail = 'Неверный формат шага'): asserts condition {
  if (!condition) throw new Error(detail);
}

export function isStep(action: LabAction): action is Step {
  return action.kind === 'choice' || action.kind === 'hotspot' || action.kind === 'item';
}

/**
 * The only write path for play, manual edits and imports. Never hydrate an
 * arbitrary GameSaveState: replay a small allow-list of operations against the
 * installed story instead. No player store, save-slot, achievement or AI hooks.
 */
export function advance(run: Run, action: LabAction): Run {
  check(run.trace.length < MAX_TRACE, `Лимит: ${MAX_TRACE} действий. Экспортируйте маршрут и начните заново.`);
  check(action && typeof action === 'object' && !Array.isArray(action));
  const { state } = run;
  const world = WORLDS[state.worldId];
  const { flags, items } = catalog(world);
  let next: GameSaveState;
  let normalized: LabAction;
  switch (action.kind) {
    case 'jump':
      check(typeof action.to === 'string' && Object.hasOwn(world.scenes, action.to), 'Нет такой сцены');
      next = { ...state, currentSceneId: action.to, history: [...state.history, action.to] };
      normalized = { kind: 'jump', to: action.to };
      break;
    case 'flag': {
      check(flags.includes(action.id) && typeof action.value === 'boolean', 'Неизвестный флаг или значение');
      const changed = { ...state.flags };
      if (action.value) changed[action.id] = true;
      else delete changed[action.id];
      next = { ...state, flags: changed };
      normalized = { kind: 'flag', id: action.id, value: action.value };
      break;
    }
    case 'inventory': {
      const item = items.get(action.id);
      check(item && typeof action.value === 'boolean', 'Нет такого предмета');
      const inventory = state.inventory.filter(i => i.id !== item.id);
      if (action.value) inventory.push({ ...item });
      next = { ...state, inventory };
      normalized = { kind: 'inventory', id: action.id, value: action.value };
      break;
    }
    case 'quest': {
      const { id, subId, value } = action;
      const quest = state.quests.find(q => q.id === id);
      check(quest && (subId === undefined || quest.subQuests.some(s => s.id === subId)), 'Нет такого задания');
      check(['active', 'completed', 'failed'].includes(value));
      next = { ...state, quests: state.quests.map(q => q.id !== id ? q : subId === undefined
        ? { ...q, status: value }
        : { ...q, subQuests: q.subQuests.map(s => s.id === subId ? { ...s, status: value } : s) }) };
      normalized = { kind: 'quest', id, subId, value };
      break;
    }
    case 'stat': {
      const { id, value } = action;
      const limits = statLimits(state);
      check(typeof id === 'string' && Object.hasOwn(limits, id) && Number.isInteger(value));
      const [min, max] = limits[id];
      check(value >= min && value <= max, `Значение вне границ ${min}…${max}`);
      if (id === 'health' || id === 'sanity') next = { ...state, stats: { ...state.stats, [id]: value } };
      else if (id === 'relationship') next = { ...state, companionRelationship: value };
      else next = { ...state, attributes: { ...state.attributes, [id]: value } };
      normalized = { kind: 'stat', id, value };
      break;
    }
    case 'choice':
    case 'item':
    case 'hotspot': {
      const { id, scene, kind, roll, to } = action;
      check(typeof id === 'string' && scene === state.currentSceneId && typeof to === 'string' && Object.hasOwn(world.scenes, to));
      check(roll === undefined || (Number.isInteger(roll) && roll >= 1 && roll <= 20), 'd20: допустимы только 1…20');
      normalized = { id, scene, kind, ...(roll === undefined ? {} : { roll }), to };
      const resolved = stepRoute(world, state, normalized);
      check(resolved?.currentSceneId === to, `Недоступное действие: ${scene} / ${id}`);
      next = resolved;
      break;
    }
    default:
      throw new Error('Неизвестная операция');
  }
  return { state: next, trace: [...run.trace, normalized], artificial: run.artificial || !isStep(normalized) };
}

export function play(world: WorldModule, trace: LabAction[]): Run {
  return trace.reduce<Run>((run, action, i) => {
    try { return advance(run, action); }
    catch (err) { throw new Error(`Шаг ${i + 1}: ${err instanceof Error ? err.message : 'ошибка'}`); }
  }, start(world));
}

export function serialize(run: Run) {
  return JSON.stringify({ format, world: run.state.worldId, trace: run.trace });
}

export function parseRun(text: string, currentWorld: WorldModule) {
  check(text.length <= MAX_BYTES && new TextEncoder().encode(text).length <= MAX_BYTES, 'Слишком большой файл');
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error('Неверный JSON'); }
  check(data?.format === format && Array.isArray(data.trace), 'Нужен экспорт пульта, не файл обычной игры');
  check(data.world === currentWorld.id, 'Сначала переключитесь на мир из файла');
  check(data.trace.length <= MAX_TRACE, 'Слишком длинная история');
  return play(currentWorld, data.trace);
}

export function actionName(world: WorldModule, action: LabAction) {
  switch (action.kind) {
    case 'jump': return 'Напрямую: ' + action.to;
    case 'flag': return (action.value ? '+ ' : '− ') + action.id;
    case 'stat': return action.id + ': ' + action.value;
    case 'inventory': return (action.value ? '+ ' : '− ') + catalog(world).items.get(action.id)?.name;
    case 'quest': return (action.subId || action.id) + ': ' + action.value;
    case 'choice': return world.scenes[action.scene]?.choices.find(c => c.id === action.id)?.text || action.id;
    case 'hotspot': return 'Осмотр: ' + (world.scenes[action.scene]?.hotspots?.find(h => h.id === action.id)?.name || action.id);
    case 'item': return 'Применить: ' + catalog(world).items.get(action.id)?.name;
  }
}

export const chapter = (scene: SceneNode) => scene.chapterTitle.split(':')[0].trim();
export type Routes = Record<string, Step[]>;
