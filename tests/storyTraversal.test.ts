import test from 'node:test';
import assert from 'node:assert/strict';
import type { SceneChoice, SceneNode, Item, WorldModule, SceneHotspot } from '../src/types';
import { WORLDS } from '../src/worlds';
import { createInitialState } from '../src/engine/gameEngine';
import { isReactivePageActive } from '../src/engine/pages';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';
import { availableSteps, replayRoute, searchWorld, stateKey, stepRoute } from '../scripts/storyTraversal';
import { inspectDefinitions, trustEnvelope } from '../scripts/storyDefinitions';
import { auditWorld } from '../scripts/validateStory';

const choice = (id: string, targetSceneId: string, extra: Partial<SceneChoice> = {}): SceneChoice => ({
  id, targetSceneId, text: id, ...extra,
});
const node = (id: string, choices: SceneChoice[], extra: Partial<SceneNode> = {}): SceneNode => ({
  id, choices, chapterTitle: 'Глава', location: id, visualPrompt: '', narrative: [id], ...extra,
});
const finish = node('end', [], { isEnding: true, endingType: 'victory' });
function fixture(...nodes: SceneNode[]): WorldModule {
  return {
    ...WORLDS.vaelen, id: 'check', startSceneId: 'start', scenes: Object.fromEntries([...nodes, finish].map(s => [s.id, s])),
    initialInventory: [], chapters: [], codex: [], endingsList: [], initialQuests: [],
  };
}
const key: Item = { id: 'key', name: 'Печать', category: 'Key', quantity: 1, description: '', loreNote: '' };
const spot: SceneHotspot = {
  id: 'stash', position: { x: 25, y: 25 }, name: 'В гроте', description: 'В тайнике ключ', foundText: 'Ключ',
  check: { attribute: 'strength', dc: 12 }, rewardItem: key, rewardFlag: 'seen',
};

test('campaign witnesses can be replayed and include every ordinary ending', () => {
  for (const w of Object.values(WORLDS)) {
    const report = auditWorld(w, { maxStates: 900, maxDepth: 64 });
    assert.deepEqual(report.issues.filter(i => i.level === 'error'), []);
    const { routes, uncovered, checks } = report.search;
    assert.deepEqual(uncovered.endings, []);
    assert.deepEqual(uncovered.scenes, []);
    for (const scene of w.endingsList ?? []) {
      const s = replayRoute(w, routes[scene.id]);
      assert.equal(s.currentSceneId, scene.id);
      assert.ok(s.unlockedEndings.includes(scene.id));
    }
    for (const counts of Object.values(checks)) assert.ok(counts.pass > 0 && counts.fail > 0);
  }
});

test('the whale scene has both an attainable trust line and less-trusting paths', () => {
  const w = WORLDS.astral;
  const scene = w.scenes.astral_whale_song;
  const gate = scene.reactivePages!.find(p => p.minRelationship !== undefined)!;
  const envelope = trustEnvelope(w).get(scene.id)!;
  assert.equal(envelope.max, 2);
  assert.equal(gate.minRelationship, 2);
  // Recreate the historical defect even after the correction.
  const copy = structuredClone(w);
  copy.scenes.astral_whale_song.reactivePages!.push({ ...gate, minRelationship: 3 });
  assert.ok(inspectDefinitions(copy).some(i => i.code === 'impossible-trust'));
  const r = searchWorld(w, { maxStates: 900 });
  const segment = r.routes[scene.id];
  const outcomes = w.scenes[w.startSceneId].choices.map(c => {
    const s = replayRoute(w, [{ ...segment[0], id: c.id }, ...segment.slice(1)]);
    return isReactivePageActive(gate, s);
  });
  assert.deepEqual(new Set(outcomes), new Set([true, false]));
});

test('a necessary investigation is not mistaken for a dead end; failure really can be a trap', () => {
  const w = fixture(node('start', [choice('gate', 'end', {
    hideIfLocked: true, condition: { hasItemsAll: ['key'], requiredFlags: ['seen'] },
  })], { hotspots: [spot] }));
  const r = searchWorld(w);
  assert.equal(r.status, 'exhaustive');
  assert.equal(r.traps.length, 1);
  assert.equal(r.traps[0].route[0].roll, 1);
  assert.equal(r.traps[0].blocked.length, 1);
  assert.equal(r.routes.end[0].roll, 20);
  assert.equal(replayRoute(w, r.routes.end).inventory[0].quantity, 1);
  const successful = replayRoute(w, [r.routes.end[0]]);
  assert.equal(stepRoute(w, successful, r.routes.end[0]), null);
  const failed = replayRoute(w, r.traps[0].route);
  assert.equal(stepRoute(w, failed, r.routes.end[0]), null);
  assert.equal(availableSteps(w, failed).length, 0);
});

test('search distinguishes absence of proof from a closed component', () => {
  const w = fixture(node('start', [choice('toB', 'b')]), node('b', [choice('toA', 'start')]));
  const tiny = searchWorld(w, { maxStates: 1 });
  assert.equal(tiny.status, 'bounded');
  assert.equal(tiny.traps.length, 0);
  assert.ok(tiny.frontier > 0);
  const deep = searchWorld(w);
  assert.equal(deep.status, 'exhaustive');
  assert.ok(deep.traps.some(t => t.scene === 'b' && t.kind === 'closed-branch'));
  assert.ok(deep.deduplicated > 0);
  assert.deepEqual(deep.uncovered.endings, ['end']);
  assert.ok(searchWorld(w, { maxDepth: 1 }).stoppedAtDepth > 0);
  assert.equal(searchWorld(w, { targetScene: 'b' }).status, 'target-found');
});

test('illegal IDs, teleports, changed dice and hypothetical targets are rejected', () => {
  const w = fixture(node('start', [choice('test', 'start', {
    skillCheck: { attribute: 'perception', dc: 10, passTargetSceneId: 'end', failEffect: { flagsSet: ['missed'] } },
  })]));
  const state = createInitialState(w);
  const [fail, pass] = availableSteps(w, state);
  const after = stepRoute(w, state, fail)!;
  assert.equal(after.flags.missed, true);
  assert.equal(stepRoute(w, after, pass), null);
  assert.equal(stepRoute(w, state, { ...fail, to: 'end' }), null);
  assert.equal(stepRoute(w, state, { ...fail, roll: 0 }), null);
  assert.equal(stepRoute(w, state, { ...fail, roll: 21 }), null);
  assert.equal(stepRoute(w, state, { ...pass, id: 'forged' }), null);
  assert.throws(() => replayRoute(w, [pass, pass]));
  assert.equal(stepRoute(w, state, { ...pass, scene: 'other' }), null);
});

test('DC uses real modifier and has no automatic 1/20 rule; resolved effects match live engine', () => {
  const attributes = WORLDS.vaelen.initialAttributes;
  assert.ok(passesCheck({ attribute: 'strength', dc: 3 }, attributes, 1));
  assert.ok(!passesCheck({ attribute: 'strength', dc: 23 }, attributes, 20));
  const c = choice('roll', 'end', {
    effect: { healthDelta: -5, flagsSet: ['shared'], itemsAdded: [key] },
    skillCheck: { attribute: 'strength', dc: 12, failMessage: '-20 HP, -3 рассудка',
      passEffect: { healthDelta: 7, flagsSet: ['shared', 'won'], itemsAdded: [{ ...key, id: 'other' }] } },
  });
  const success = resolveSkillChoice(c, true);
  assert.deepEqual(success.effect?.flagsSet, ['shared', 'won']);
  assert.equal(success.effect?.itemsAdded?.length, 2);
  assert.equal(success.effect?.healthDelta, 7);
  const fail = resolveSkillChoice(c, false);
  assert.equal(fail.effect?.healthDelta, -20);
  assert.equal(fail.effect?.sanityDelta, -3);
  assert.equal(fail.skillCheck, undefined);
  assert.equal(c.effect?.healthDelta, -5);
});

test('consumable can unlock a stat gate; charges, flags, quests and visits cannot collapse', () => {
  const w = fixture(node('start', [choice('gate', 'end', { condition: { minHealth: 95 } })]));
  w.initialStats = { ...w.initialStats, health: 80 };
  w.initialInventory = [{ ...key, usable: true, useAction: { label: '', description: '', healthDelta: 20, consumedOnUse: true } }];
  const r = searchWorld(w);
  assert.equal(r.routes.end[0].kind, 'item');
  const end = replayRoute(w, r.routes.end);
  assert.equal(end.inventory.length, 0);
  const s = createInitialState(w);
  const base = stateKey(s);
  assert.equal(stateKey({ ...s, savedAt: -1, chronicleLog: [] }), base);
  assert.notEqual(stateKey({ ...s, inventory: [{ ...key, charges: 0 }] }), base);
  assert.notEqual(stateKey({ ...s, quests: WORLDS.vaelen.initialQuests }), base);
  assert.notEqual(stateKey({ ...s, history: ['old', 'start'] }), base);
  assert.notEqual(stateKey({ ...s, flags: { x: true } }), base);
  assert.notEqual(stateKey({ ...s, choiceRolls: { foo: 2 } }), base);
  assert.equal(stateKey({ ...s, flags: { a: true, b: true } }), stateKey({ ...s, flags: { b: true, a: true } }));
});

test('automatic defeat overrides the scripted target, with health before sanity', () => {
  const w = fixture(node('start', [choice('fall', 'end', { effect: { healthDelta: -100, sanityDelta: -100 } })]),
    node('hp', [], { isEnding: true, endingType: 'defeat_health' }),
    node('sanity', [], { isEnding: true, endingType: 'defeat_sanity' }));
  const r = searchWorld(w);
  assert.equal(r.routes.hp[0].to, 'hp');
  assert.equal(replayRoute(w, r.routes.hp).currentSceneId, 'hp');
  assert.deepEqual(r.uncovered.endings, ['end']);
  assert.deepEqual(r.uncovered.defeats, ['sanity']);
});

test('detects contradictory flags, invalid references, and a dev preset cannot fabricate evidence', () => {
  const c = choice('same', 'missing', {
    effect: { flagsSet: ['x'], flagsUnset: ['x'], questUpdate: { questId: 'lost', status: 'failed' } },
    condition: { requiredFlags: ['x', 'preset'], forbiddenFlags: ['x'], hasItem: 'missing' },
  });
  const w = fixture(node('start', [c, choice('same', 'end')]));
  w.codex = [{ id: 'entry', title: 'X', category: 'Лор', content: 'X', unlockFlag: 'preset' }];
  w.chapters = [{ id: 'chapter', number: '1', title: 'A', startSceneId: 'missing', devPreset: { flags: ['preset'] } }];
  const codes = new Set(auditWorld(w).issues.map(i => i.code));
  for (const expected of ['duplicate-id', 'missing-target', 'contradictory-flag', 'contradictory-effect',
    'unknown-quest', 'unknown-flag', 'unknown-item', 'codex-no-evidence', 'missing-chapter-start']) {
    assert.ok(codes.has(expected), expected);
  }
});

test('vital bounds honour one-shot locks and remain conservative with conflicting same-ID consumables', () => {
  const berry = { ...key, usable: true, useAction: { label: 'eat', description: '', sanityDelta: -4, consumedOnUse: true } };
  const w = fixture(node('start', [
    choice('stash', 'alley', { effect: { itemsAdded: [berry] } }),
    choice('other', 'alley', { effect: { itemsAdded: [{ ...berry, useAction: { ...berry.useAction, sanityDelta: 1 } }] } }),
  ]), node('alley', [
    choice('burn', 'alley', { condition: { forbiddenFlags: ['once'] }, effect: { healthDelta: -20, flagsSet: ['once'] } }),
    choice('exit', 'end'),
  ]));
  const result = searchWorld(w);
  assert.equal(result.vitals.health.lowerBound, w.initialStats.health - 20);
  assert.equal(result.vitals.sanity.lowerBound, w.initialStats.sanity - 4);
  // Undoing the flag re-enables self-damage, while a teleport invalidates this abstract model.
  w.scenes.alley.choices.push(choice('reset', 'alley', { effect: { flagsUnset: ['once'] } }));
  assert.equal(searchWorld(w).vitals.health.lowerBound, 0);
  w.initialInventory = [{ ...berry, useAction: { ...berry.useAction, targetSceneId: 'alley' } }];
  assert.equal(searchWorld(w, { maxStates: 50 }).vitals.health.lowerBound, null);
});

test('a relaxed defeat candidate never becomes a witness when access is actually locked', () => {
  const w = fixture(node('start', [
    choice('hidden', 'end', { effect: { healthDelta: -100 }, condition: { requiredFlags: ['missing'] } }),
    choice('safe', 'end'),
  ]), node('hp', [], { isEnding: true, endingType: 'defeat_health' }));
  const r = searchWorld(w);
  assert.equal(r.vitals.health.lowerBound, 0);
  assert.deepEqual(r.uncovered.defeats, ['hp']);
  assert.ok(!r.routes.hp);
  const a = searchWorld(WORLDS.vaelen, { maxStates: 500 });
  const result = replayRoute(WORLDS.vaelen, a.routes.v_ending_defeat_hp);
  assert.equal(result.stats.health, 0);
  assert.equal(result.currentSceneId, 'v_ending_defeat_hp');
});

test('a scripted link to a defeat bypasses the stat floor; do not mark it impossible', () => {
  const w = fixture(node('start', [choice('force', 'hp'), choice('ok', 'end')]),
    node('hp', [], { isEnding: true, endingType: 'defeat_health' }));
  const limited = auditWorld(w, { maxStates: 0 });
  assert.deepEqual(limited.excludedDefeats, []);
  assert.deepEqual(limited.uncertainDefeats, ['hp']);
  const full = auditWorld(w);
  assert.deepEqual(full.uncertainDefeats, []);
  assert.deepEqual(full.excludedDefeats, []);
  assert.equal(full.search.routes.hp[0].to, 'hp');
});

test('evidence situated behind its own gate is impossible, but a detour or hidden clue works', () => {
  const w = fixture(node('start', [
    choice('locked', 'vault', { condition: { hasItem: 'key', anyFlags: ['law'] } }),
    choice('leave', 'end'),
  ]), node('vault', [choice('tooLate', 'end', { effect: { itemsAdded: [key], flagsSet: ['law'] } })]));
  const impossible = inspectDefinitions(w).map(x => x.code);
  assert.ok(impossible.includes('item-behind-gate'));
  assert.ok(impossible.includes('flags-behind-gate'));
  w.scenes.start.hotspots = [
    { ...spot, id: 'later', requiredFlag: 'law', rewardItem: key, rewardFlag: undefined },
    { ...spot, id: 'sooner', rewardFlag: 'law', rewardItem: undefined },
  ];
  assert.deepEqual(inspectDefinitions(w).filter(x => x.code.includes('behind-gate')), []);
  const r = searchWorld(w);
  assert.deepEqual(r.routes.vault.map(s => s.id), ['sooner', 'later', 'locked']);
});

test('book chapter groups match the UI, and authored alternative entrances keep the first real arrival', () => {
  for (const w of Object.values(WORLDS)) {
    const groups = new Set(w.chapters!.map(c => c.number));
    for (const s of Object.values(w.scenes).filter(s => !s.isEnding))
      assert.ok(groups.has(s.chapterTitle.split(':')[0].trim()), s.id);
    for (const c of w.chapters!) for (const entrance of [c.startSceneId, ...(c.alternateStartSceneIds ?? [])])
      assert.equal(w.scenes[entrance].chapterTitle.split(':')[0].trim(), c.number, entrance);
  }
  const w = fixture(node('start', [choice('via_detour', 'detour'), choice('via_main', 'main')]),
    node('main', [choice('explore', 'detour'), choice('finish', 'end')]),
    node('detour', [choice('leave', 'main')]));
  w.chapters = [
    { id: 'one', number: 'I', title: 'Выход', startSceneId: 'start' },
    { id: 'two', number: 'II', title: 'Вход', startSceneId: 'main', alternateStartSceneIds: ['detour'] },
  ];
  for (const first of ['detour', 'main']) {
    const s = createInitialState(w);
    const entered = stepRoute(w, s, availableSteps(w, s).find(x => x.to === first)!)!;
    const later = stepRoute(w, entered, availableSteps(w, entered).find(x => x.to !== 'end')!)!;
    assert.equal(later.chapterSnapshots!.two.sceneId, first);
  }
  w.chapters[1].alternateStartSceneIds = ['start', 'missing'];
  const issues = auditWorld(w).issues;
  assert.ok(issues.some(i => i.code === 'missing-chapter-start' && i.source === 'two'));
  assert.ok(issues.some(i => i.source === 'chapterStarts'));
});
