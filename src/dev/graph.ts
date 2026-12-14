import type { SearchResult } from '../../scripts/storyTraversal';
import { resolveSkillChoice } from '../engine/skillCheck';
import type { SceneNode, WorldModule } from '../types';
import { catalog, chapter, type Routes } from './model';

export type Edge = {
  source: string;
  to: string;
  title: string;
  type: 'choice' | 'pass' | 'fail' | 'item' | 'loss';
  conditional: boolean;
};

export const filters = {
  all: 'Все сцены', ending: 'Финалы', branches: 'Развилки', rolls: 'Проверки d20',
  none: 'Нет маршрута', unavailable: 'Недостижимые', disconnected: 'Вне графа', blocked: 'Тупики',
};

export type Filter = keyof typeof filters;
export const loss = (s: SceneNode) => s.endingType === 'defeat_health' || s.endingType === 'defeat_sanity';

/** Topology is deliberately permissive: never equate a linked scene with a proven route. */
export function graphData(world: WorldModule, routes: Routes, evidence?: Pick<SearchResult, 'vitals' | 'status'>) {
  const edges: Edge[] = [];
  const scenes = Object.values(world.scenes);
  for (const scene of scenes) {
    for (const choice of scene.choices) {
      const append = (to: string, type: Edge['type']) => edges.push({
        source: scene.id, to, type,
        title: choice.text + (type === 'pass' ? ' · успех' : type === 'fail' ? ' · провал' : ''),
        conditional: !!choice.condition,
      });
      if (choice.skillCheck) {
        append(resolveSkillChoice(choice, true).targetSceneId, 'pass');
        append(resolveSkillChoice(choice, false).targetSceneId, 'fail');
      } else append(choice.targetSceneId, 'choice');
    }
    for (const item of catalog(world).items.values()) {
      if (scene.isEnding || !item.usable || !item.useAction?.targetSceneId) continue;
      const { applicableInScenes, healthDelta, sanityDelta } = item.useAction;
      const contextual = applicableInScenes?.includes(scene.id)
        || scene.choices.some(c => c.condition?.hasItem === item.id || c.condition?.hasItemsAll?.includes(item.id))
        || scene.hotspots?.some(h => h.requiredItem === item.id);
      if (!contextual && (healthDelta ?? 0) <= 0 && (sanityDelta ?? 0) <= 0) continue;
      edges.push({ source: scene.id, to: item.useAction.targetSceneId, type: 'item', title: item.name, conditional: true });
    }
  }
  // Resource-based deaths aren't fixed choice targets. Only draw *observed*
  // transitions here, and keep the remaining defeats out of static warnings.
  for (const steps of Object.values(routes)) {
    const last = steps.at(-1);
    if (last && world.scenes[last.to] && loss(world.scenes[last.to]) &&
        !edges.some(edge => edge.source === last.scene && edge.to === last.to)) {
      edges.push({ source: last.scene, to: last.to, title: 'Истощение ресурса', type: 'loss', conditional: true });
    }
  }
  const depth = new Map<string, number>([[world.startSceneId, 0]]);
  for (const [source, level] of depth) {
    for (const edge of edges) {
      if (edge.source === source && world.scenes[edge.to] && !depth.has(edge.to))
        depth.set(edge.to, level + 1);
    }
  }
  const disconnected = new Set(scenes.filter(s => !depth.has(s.id) && !loss(s) && !routes[s.id]).map(s => s.id));
  // Keep the witness search bound separate from independent evidence of
  // impossibility. A resource bound never excludes a direct authored link.
  const unavailable = new Map<string, string>();
  for (const s of scenes) {
    if (routes[s.id]) continue;
    if (disconnected.has(s.id)) unavailable.set(s.id, 'Узел вне графа обычных переходов.');
    else if (!depth.has(s.id) && loss(s) && evidence?.vitals) {
      const hp = s.endingType === 'defeat_health';
      const floor = evidence.vitals[hp ? 'health' : 'sanity'].lowerBound;
      if (floor !== null && floor > 0) unavailable.set(s.id,
        'Поражение недостижимо в этой версии: ' + (hp ? 'здоровье' : 'рассудок') +
        ' не опускается ниже ' + floor + ' даже при ослабленных условиях обхода.');
    }
    if (!unavailable.has(s.id) && evidence?.status === 'exhaustive') {
      unavailable.set(s.id, 'Все состояния модели исчерпаны. Допустимого пути к сцене нет.');
    }
  }
  const blocked = new Set(scenes.filter(s => !s.isEnding &&
    !edges.some(e => e.source === s.id && e.to !== s.id && world.scenes[e.to])).map(s => s.id));
  const ordered = [...scenes].sort((a,b) => (depth.get(a.id) ?? Infinity) - (depth.get(b.id) ?? Infinity));
  return { edges, depth, disconnected, unavailable, blocked, ordered };
}

export type GraphData = ReturnType<typeof graphData>;

export function filterScenes(graph: GraphData, routes: Routes, term: string, part: string, filter: Filter) {
  const query = term.trim().toLocaleLowerCase('ru');
  return graph.ordered.filter(scene => {
    if (part && chapter(scene) !== part) return false;
    if (query && ![scene.id, scene.location, scene.chapterTitle, scene.endingTitle, scene.endingEpilogue, ...scene.narrative,
        ...(scene.reactivePages ?? []).map(p => p.text), ...scene.choices.flatMap(c => [c.id, c.text]),
        ...(scene.hotspots ?? []).flatMap(h => [h.id, h.name])]
        .some(value => value?.toLocaleLowerCase('ru').includes(query))) return false;
    switch (filter) {
      case 'ending': return scene.isEnding;
      case 'branches': return scene.choices.length > 1;
      case 'rolls': return scene.choices.some(c => c.skillCheck) || scene.hotspots?.some(h => h.check);
      case 'none': return !routes[scene.id];
      case 'unavailable': return graph.unavailable.has(scene.id);
      case 'disconnected': return graph.disconnected.has(scene.id);
      case 'blocked': return graph.blocked.has(scene.id);
      default: return true;
    }
  });
}
