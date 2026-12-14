import test from 'node:test';
import assert from 'node:assert/strict';
import { availableSteps, searchWorld, stateKey } from '../scripts/storyTraversal';
import { filterScenes, graphData, loss } from '../src/dev/graph';
import { advance, catalog, chapter, format, MAX_TRACE, parseRun, play, serialize, slotKey, start } from '../src/dev/model';
import { BEFORE_ROLLBACK_SLOT_PREFIX, importSaveFromJson, SAVE_STORAGE_KEY_PREFIX } from '../src/engine/gameEngine';
import { WORLD_LIST, WORLDS } from '../src/worlds';

const world = WORLDS.vaelen;

test('lab: every witness presented in each world can be replayed and reimported without edits', () => {
  for (const w of WORLD_LIST) {
    const data = searchWorld(w, {maxStates:500, maxDepth:65});
    const {routes} = data;
    const graph = graphData(w, routes, data);
    for (const scene of Object.values(w.scenes).filter(loss)) {
      if (routes[scene.id]) assert.equal(graph.unavailable.has(scene.id), false);
      else {
        const lower = data.vitals[scene.endingType === 'defeat_health' ? 'health' : 'sanity'].lowerBound;
        if (lower && !graph.depth.has(scene.id)) assert.ok(graph.unavailable.get(scene.id)?.includes(String(lower)));
      }
    }
    const endings = new Set<string>();
    for (const [scene, path] of Object.entries(routes)) {
      const run = play(w, path);
      assert.equal(run.state.currentSceneId, scene);
      assert.equal(run.artificial, false);
      const replay = parseRun(serialize(run), w);
      assert.equal(stateKey(replay.state), stateKey(run.state));
      assert.deepEqual(replay.state.unlockedEndings, run.state.unlockedEndings);
      assert.deepEqual(replay.state.unlockedCGs, run.state.unlockedCGs);
      if (w.scenes[scene].isEnding && !loss(w.scenes[scene])) {
        assert.ok(run.state.unlockedEndings.includes(scene));
        endings.add(scene);
      }
    }
    assert.ok(endings.size, 'Need at least one reproducible story ending per world: ' + w.id);
    assert.deepEqual(start(w).state.unlockedEndings, []);
    assert.deepEqual(start(w).state.unlockedCGs, []);
  }
});

test('lab: forcing two feasible d20 outcomes uses the engine; rollback restores original state', () => {
  const opening = start(world);
  const approach = availableSteps(world, opening.state).find(s => s.to === 'v_prologue_crossing');
  assert.ok(approach);
  const crossing = advance(opening, approach);
  const steps = availableSteps(world, crossing.state).filter(s => s.kind === 'choice' && s.roll);
  const low = steps.find(s => s.roll === 1);
  const high = steps.find(s => s.id === low?.id && s.roll === 20);
  assert.ok(low && high);
  const fail = advance(crossing, low), pass = advance(crossing, high);
  assert.ok(fail.state.stats.health < pass.state.stats.health || fail.state.stats.sanity < pass.state.stats.sanity);
  assert.ok(!fail.artificial && !pass.artificial);
  assert.equal(stateKey(play(world, pass.trace.slice(0, -1)).state), stateKey(crossing.state));
  assert.throws(() => advance(crossing, {...low, roll:0}));
  assert.throws(() => advance(crossing, {...high, roll:21}));
  assert.throws(() => advance(crossing, {...low, to:world.startSceneId}));
});

test('lab: direct jumps and manual edits cannot be mistaken for a reachable run', () => {
  const base = start(world);
  const { flags, items } = catalog(world);
  const itemId = [...items.keys()].find(id => !base.state.inventory.some(i => i.id === id));
  assert.ok(flags.length && itemId);
  const run = play(world, [
    {kind:'jump', to:'v_prologue_crossing'},
    {kind:'flag', id:flags[0], value:true},
    {kind:'stat', id:'health', value:25},
    {kind:'stat', id:'strength', value:17},
    {kind:'inventory', id:itemId, value:true},
    {kind:'quest', id:base.state.quests[0].id, value:'completed'},
  ]);
  assert.equal(run.artificial, true);
  assert.equal(run.state.flags[flags[0]], true);
  assert.ok(run.state.inventory.some(i => i.id === itemId));
  assert.equal(run.state.quests[0].status, 'completed');
  assert.equal(run.state.attributes.strength, 17);
  assert.equal(run.state.stats.health, 25);
  assert.equal(stateKey(start(world).state), stateKey(base.state));
  const recovered = parseRun(serialize(run), world);
  assert.equal(recovered.artificial, true);
  assert.equal(stateKey(recovered.state), stateKey(run.state));
  assert.equal(play(world, run.trace.slice(0, 0)).artificial, false);
});

test('lab: player saves and sandbox exports are mutually incompatible; forged steps fail closed', () => {
  const base = start(world);
  const exported = serialize(base);
  assert.equal(importSaveFromJson(exported), null);
  assert.throws(() => parseRun(JSON.stringify(base.state), world));
  assert.throws(() => parseRun(exported, WORLDS.astral));
  assert.throws(() => parseRun('{', world));
  const encoded = (trace:unknown[]) => JSON.stringify({format, world:world.id, trace});
  for (const step of [
    null, {kind:'jump', to:'constructor'}, {kind:'flag', id:'__proto__', value:true},
    {kind:'stat', id:'health', value:-1}, {kind:'stat', id:'sanity', value:1.5},
    {kind:'choice', scene:world.startSceneId, id:'absent', to:world.startSceneId},
    {kind:'inventory', id:'absent', value:true}, {kind:'quest', id:'absent', value:'active'},
    {kind:'gameSave', state:base.state},
  ]) assert.throws(() => parseRun(encoded([step]), world));
  assert.throws(() => parseRun(encoded(Array(MAX_TRACE + 1).fill({kind:'jump', to:world.startSceneId})), world));
  const keys = new Set<string>();
  for (const w of WORLD_LIST) {
    for (const slot of ['session','A','B','C'] as const) {
      const key = slotKey(w.id, slot);
      assert.ok(!key.startsWith(SAVE_STORAGE_KEY_PREFIX) && !key.startsWith(BEFORE_ROLLBACK_SLOT_PREFIX));
      keys.add(key);
    }
  }
  assert.equal(keys.size, 4 * WORLD_LIST.length);
});

test('lab graph: static disconnection, dead end and unsearched are distinct; chapter/text filters compose', () => {
  const initial = world.scenes[world.startSceneId];
  const isolated = {...initial, id:'isolated-test', choices:[], hotspots:[], location:'Дальняя пристань'};
  const w = {...world, scenes:{...world.scenes, [isolated.id]:isolated}};
  const routes = {[w.startSceneId]:[]};
  const graph = graphData(w, routes);
  assert.ok(graph.blocked.has(isolated.id));
  assert.ok(graph.disconnected.has(isolated.id));
  assert.ok(!graph.disconnected.has('v_prologue_crossing'));
  assert.ok(!graph.unavailable.has('v_prologue_crossing'));
  for (const defeat of Object.values(w.scenes).filter(loss)) assert.ok(!graph.unavailable.has(defeat.id));
  assert.ok(filterScenes(graph, routes, '', '', 'none').some(s => s.id === 'v_prologue_crossing'));
  assert.ok(!filterScenes(graph, routes, '', '', 'none').some(s => s.id === w.startSceneId));
  assert.deepEqual(filterScenes(graph, routes, 'ПРИСТАНЬ', chapter(initial), 'disconnected').map(s=>s.id), [isolated.id]);
  assert.ok(filterScenes(graph, routes, '', '', 'ending').every(s => s.isEnding));
  assert.ok(graph.edges.some(e => e.source === 'v_prologue_crossing' && e.type === 'pass'));
  assert.ok(graph.edges.some(e => e.source === 'v_prologue_crossing' && e.type === 'fail'));
});
