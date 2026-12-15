import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLDS } from '../src/worlds';
import { validatePageArt } from './pageArtValidation';
import { vaelenStory } from '../src/worlds/vaelen.story';
import { astralStory } from '../src/worlds/astral.story';
import { vaelenWorld } from '../src/worlds/vaelen';
import { astralWorld } from '../src/worlds/astral';
import type { StoryPack } from '../src/worlds/storyKit';
import type { WorldModule } from '../src/types';
import { allItems, inspectDefinitions, outcomes, trustEnvelope, type Diagnostic } from './storyDefinitions';
import { replayRoute, searchWorld, type SearchOptions, type Step } from './storyTraversal';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const overlays: Record<string, [StoryPack, WorldModule]> = {
  vaelen: [vaelenStory, vaelenWorld],
  astral: [astralStory, astralWorld],
};

const isDefeat = (type?: string) => type === 'defeat_health' || type === 'defeat_sanity';
const cited = (steps: Step[]) =>
  steps.map(s => (s.kind === 'choice' ? '' : s.kind + ':') + s.id + (s.roll ? '(d20=' + s.roll + ')' : '')).join(' → ');

/** Structural pass over the effective world, plus references from unapplied patches. */
export function validateWorld(worldId: string, world: WorldModule, pack?: StoryPack, baseWorld?: WorldModule) {
  const issues = inspectDefinitions(world);
  const error = (code: string, source: string, message: string) =>
    issues.push({ code, source, message, level: 'error' });
  const sceneIds = new Set(Object.keys(world.scenes));
  const graph = [];
  let readySceneFiles = 0;
  let choices = 0;
  let hotspots = 0;
  let checks = 0;
  if (world.id !== worldId || (pack && pack.worldId !== worldId)) error('world-id', worldId, world.id);
  if (!sceneIds.has(world.startSceneId)) error('missing-start', worldId, world.startSceneId);
  for (const [from, to] of Object.entries(pack?.redirects ?? {}))
    if (!sceneIds.has(to)) error('broken-redirect', from, to);
  for (const [id, patch] of Object.entries(pack?.patches ?? {})) {
    if (!baseWorld?.scenes[id] && !pack?.scenes?.[id]) error('broken-patch', worldId, id);
    // appendChoices overwrites earlier entries; detect duplicates before merge.
    for (const group of [patch.prependChoices, patch.appendChoices, patch.replaceChoices]) {
      const keys = new Set<string>();
      for (const c of group ?? []) {
        if (keys.has(c.id)) error('duplicate-patch-id', id, c.id);
        keys.add(c.id);
      }
    }
  }
  for (const chapter of world.chapters ?? [])
    for (const id of [chapter.startSceneId, ...(chapter.alternateStartSceneIds ?? [])])
      if (!sceneIds.has(id)) error('missing-chapter-start', chapter.id, id);
  for (const ending of world.endingsList ?? [])
    if (!sceneIds.has(ending.id)) error('missing-ending', worldId, ending.id);

  function image(url: string | undefined, source: string) {
    if (!url || /^(https?:|data:)/i.test(url)) return;
    const clean = url.split(/[?#]/)[0].replace(/^\/+/, '');
    const resolved = path.resolve(publicDir, clean);
    if (!resolved.startsWith(path.resolve(publicDir) + path.sep) || !fs.statSync(resolved, { throwIfNoEntry: false })?.isFile())
      error('missing-image', source, url);
  }

  image(world.coverImage, worldId);
  for (const e of world.endingsList ?? []) image(e.cgUrl, e.id);
  for (const i of allItems(world)) image(i.illustrationUrl, i.id);
  for (const [id, node] of Object.entries(world.scenes)) {
    if (/^[A-Za-z0-9_-]+$/.test(id) && fs.existsSync(path.resolve(publicDir, 'scenes', id + '.webp'))) readySceneFiles++;
    image(node.localImage, id);
    image(node.cgIllustration?.url, id);
    image(node.activeSpeaker?.avatarUrl, id);
    choices += node.choices.length;
    hotspots += node.hotspots?.length ?? 0;
    checks += (node.hotspots ?? []).filter(h => h.check).length;
    // Do not call an item-only scene dead here: the concrete explorer checks all moves.
    for (const c of node.choices) {
      if (c.skillCheck) checks++;
      const where = id + '/' + c.id;
      const targets = [c.targetSceneId, c.skillCheck?.passTargetSceneId, c.skillCheck?.failTargetSceneId];
      for (const [index, target] of targets.entries()) {
        if (index && target === undefined) continue;
        if (!target || !sceneIds.has(target)) error('missing-target', where, ['default', 'pass', 'fail'][index] + ': ' + target);
      }
      for (const [i, result] of outcomes(c).entries()) graph.push({
        from: id, choice: c.id, to: result.targetSceneId,
        ...(c.skillCheck ? { roll: i ? 'fail' : 'pass' } : {}),
        ...(c.condition ? { when: c.condition } : {}),
      });
    }
  }
  const structural = trustEnvelope(world);
  const unreachable = [...sceneIds].filter(id => !structural.has(id) && !isDefeat(world.scenes[id].endingType));
  for (const id of unreachable) error('disconnected-scene', id, 'Нет даже структурного пути от старта');
  const scenes = Object.values(world.scenes);
  const endings = scenes.filter(s => s.isEnding && !isDefeat(s.endingType)).map(s => s.id);
  const defeats = scenes.filter(s => s.isEnding && isDefeat(s.endingType)).map(s => s.id);
  return {
    worldId, worldTitle: world.title, start: world.startSceneId, totalScenes: sceneIds.size, readySceneFiles,
    endings, defeats, chapters: world.chapters?.map(c => [c.id, c.startSceneId]) ?? [],
    choices, hotspots, checks, codex: world.codex?.length ?? 0, graph, unreachable, issues,
  };
}

export function auditWorld(world: WorldModule, options: SearchOptions = {}, overlay?: [StoryPack, WorldModule], id = world.id) {
  const staticReport = validateWorld(id, world, overlay?.[0], overlay?.[1]);
  const issues = staticReport.issues;
  const search = searchWorld(world, options);
  for (const [scene, steps] of Object.entries(search.routes)) {
    try {
      if (replayRoute(world, steps).currentSceneId !== scene) throw Error('Конечная сцена не совпала');
    } catch (e) {
      issues.push({ level: 'error', code: 'invalid-witness', source: scene, message: String(e) });
    }
  }
  for (const trap of search.traps) issues.push({
    level: 'error', code: trap.kind, source: trap.scene,
    message: 'Нет продолжения к финалу без отката: ' + cited(trap.route) + ' | ' + trap.blocked.join('; '),
  });
  for (const x of search.rewardsOnRepeat) issues.push({
    level: 'warning', code: 'repeated-reward', source: x.scene + '/' + x.source, message: x.item,
  });
  for (const [group, unknown] of Object.entries(search.uncovered)) {
    if (group === 'defeats' || !unknown.length) continue;
    const proven = search.status === 'exhaustive';
    issues.push({
      level: proven && ['scenes', 'endings', 'chapters'].includes(group) ? 'error' : 'warning',
      code: proven ? 'unreachable-in-forward-model' : 'not-witnessed',
      source: group, message: unknown.join(', '),
    });
  }
  for (const [key, count] of Object.entries(search.checks)) {
    if (!count.pass || !count.fail) issues.push({ level: 'warning', code: 'd20-partial', source: key,
      message: `Проверено успехов: ${count.pass}, провалов: ${count.fail}` });
  }
  for (const stat of ['health', 'sanity'] as const) {
    const floor = search.vitals[stat].lowerBound;
    if (floor !== null && floor > search.minimumObserved[stat])
      issues.push({ level: 'error', code: 'invalid-stat-bound', source: stat, message: 'Измеренное значение ниже расчётной границы' });
  }
  // An authored edge could intentionally point to a defeat independently of
  // damage. A positive floor only rules out automatic redirects, never such edges.
  const excludedDefeats = search.uncovered.defeats.filter(id => {
    const stat = world.scenes[id].endingType === 'defeat_health' ? 'health' : 'sanity';
    return search.status === 'exhaustive' || (
      (search.vitals[stat].lowerBound ?? 0) > 0 && id !== world.startSceneId &&
      !staticReport.graph.some(e => e.to === id) &&
      !allItems(world).some(i => i.useAction?.targetSceneId === id)
    );
  });
  const uncertainDefeats = search.uncovered.defeats.filter(id => !excludedDefeats.includes(id));
  return { ...staticReport, search, excludedDefeats, uncertainDefeats };
}

export type WorldValidationReport = ReturnType<typeof auditWorld>;
const scope = [
  'Структурно проверены все загруженные сцены, включая обе ветви d20. Обычная новая игра, только движение вперёд.',
  'Обход вызывает игровой движок. Представители d20: по одному значению на каждый возможный бинарный исход; повтор использует сохранённый бросок.',
  'Ключ: сцена, параметры, доверие, инвентарь с количествами и зарядами, флаги, статусы задач и тайников, броски, посещённые локации для Кодекса.',
  'Терминальные состояния объединены по сцене после учёта знаний и задач. Журнал, время, интерфейс, откаты, NG+, импорт и ручные переходы отладчика не моделируются.',
  'exhaustive — исчерпаны нормализованные состояния этой модели; bounded — есть нераскрытая граница. Не найденный при ограничении путь не доказывает невозможность.',
  'Автоматические поражения учитываются отдельно от авторских развязок. Маршруты повторены движком, не браузером.',
  'Нижние границы HP и рассудка получены с ослабленными условиями и запасом на урон от предметов. Положительная граница исключает обнуление в обычной игре; ноль не доказывает его.',
];

export function collectReports(options: SearchOptions = {}) {
  const worlds = Object.entries(WORLDS).map(([id, world]) => auditWorld(world, options, overlays[id], id));
  const artIssues = validatePageArt(Object.values(WORLDS));
  const issues: Diagnostic[] = [...worlds.flatMap(r => r.issues), ...artIssues];
  const errors = issues.filter(x => x.level === 'error').length;
  return { schema: 1, scope, errors, warnings: issues.length - errors, worlds, artIssues };
}

type Reports = ReturnType<typeof collectReports>;
export function markdown(report: Reports, detailed = true): string {
  const lines = ['# Проверка сюжетов', '', ...report.scope.map(s => '- ' + s)];
  for (const world of report.worlds) {
    const { search: s } = world;
    const count = (ids: string[]) => ids.filter(id => !!s.routes[id]).length;
    const missing = (ids: string[]) => ids.length ? ids.join(', ') : 'нет';
    const regular = Object.keys(s.routes).length - count(world.defeats);
    lines.push('', '## ' + world.worldTitle + ' (' + world.worldId + ')', '',
      `- Сцен без поражений: ${regular}/${world.totalScenes - world.defeats.length}. Развязок: ${count(world.endings)}/${world.endings.length}. Автопоражений: ${count(world.defeats)}/${world.defeats.length}.`,
      `- ${s.status}: раскрыто ${s.expanded} из лимита ${s.bounds.maxStates}, переходов ${s.transitions}, повторных входов ${s.revisits}, повторных состояний ${s.deduplicated}.`,
      `- Глубина: ${s.deepest}/${s.bounds.maxDepth}. Граница: ${s.frontier}, из неё по глубине: ${s.stoppedAtDepth}.`,
      `- Выборы: ${world.choices - s.uncovered.choices.length}/${world.choices}. Тайники: ${world.hotspots - s.uncovered.hotspots.length}/${world.hotspots}. Кодекс: ${world.codex - s.uncovered.codex.length}/${world.codex}. Проверки d20: ${Object.keys(s.checks).length}/${world.checks}.`,
      `- Тупики и закрытые ветви: ${s.traps.length}. Структурно недостижимы: ${missing(world.unreachable)}.`,
      `- Нижняя граница HP: ${s.vitals.health.lowerBound ?? 'нет оценки'}, рассудка: ${s.vitals.sanity.lowerBound ?? 'нет оценки'}.`,
      `- Минимумы, фактически встреченные в обходе: HP ${s.minimumObserved.health}, рассудок ${s.minimumObserved.sanity}.`,
      `- Поражения, недостижимые в модели новой игры: ${missing(world.excludedDefeats)}.`,
      `- Поражения, достижимость которых неизвестна: ${missing(world.uncertainDefeats)}.`,
    );
    for (const issue of world.issues) lines.push(`- **${issue.level}** ${issue.code} / ${issue.source}: ${issue.message}`);
    if (detailed) {
      lines.push('', '### Маршруты к финалам', '');
      for (const scene of [...world.endings, ...world.defeats]) {
        if (s.routes[scene]) lines.push(`- ${scene}: ${cited(s.routes[scene]) || 'старт'}`);
      }
      for (const r of s.rewardsOnRepeat) lines.push(`- Повторная награда ${r.item}: ${cited(r.route)}`);
    }
  }
  for (const issue of report.artIssues) lines.push(`- **${issue.code} / ${issue.source}**: ${issue.message}`);
  lines.push('', `Ошибок: ${report.errors}. Предупреждений: ${report.warnings}.`, '');
  return lines.join('\n');
}

function dot(report: Reports): string {
  const lines = ['digraph Story {', 'rankdir=LR;', 'node [fontname="Arial"];'];
  const quote = (s: string) => JSON.stringify(s);
  for (const w of report.worlds) {
    const node = (id: string) => quote(w.worldId + '/' + id);
    lines.push('subgraph ' + quote('cluster_' + w.worldId) + ' {', 'label=' + quote(w.worldTitle) + ';');
    for (const id of Object.keys(WORLDS[w.worldId].scenes)) {
      const shape = w.endings.includes(id) ? 'doublecircle' : w.defeats.includes(id) ? 'octagon' : id === w.start ? 'box' : 'ellipse';
      const style = w.search.routes[id] ? 'solid' : 'dashed';
      lines.push(`${node(id)} [label=${quote(id)},shape=${shape},style=${style}];`);
    }
    for (const e of w.graph) {
      const label = e.choice + (e.roll ? ' / ' + e.roll : '') + (e.when ? ' *' : '');
      lines.push(`${node(e.from)} -> ${node(e.to)} [label=${quote(label)}];`);
    }
    lines.push('}');
  }
  return lines.concat('}', '').join('\n');
}

type CliOptions = SearchOptions & { out?: string; json?: boolean };
export function runValidation(options: CliOptions = {}): boolean {
  const report = collectReports(options);
  if (options.out) {
    fs.mkdirSync(options.out, { recursive: true });
    for (const [name, data] of Object.entries({
      'story-validation.json': JSON.stringify(report, null, 2) + '\n',
      'story-validation.md': markdown(report),
      'story-graph.dot': dot(report),
    })) fs.writeFileSync(path.join(options.out, name), data);
  }
  console.log(options.json ? JSON.stringify(report) : markdown(report, false));
  return report.errors === 0;
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = {};
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--json': options.json = true; break;
      case '--max-states': options.maxStates = Number(args[++i]); break;
      case '--max-depth': options.maxDepth = Number(args[++i]); break;
      case '--out':
        if (!args[++i] || args[i].startsWith('--')) throw new Error('Укажите каталог после --out');
        options.out = args[i]; break;
      default: throw new Error('Неизвестный параметр: ' + args[i]);
    }
  }
  return options;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runValidation(parseArgs(process.argv.slice(2))) ? 0 : 1;
}
