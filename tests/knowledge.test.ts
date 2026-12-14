import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WORLDS } from '../src/worlds';
import type { CodexEntry, GameSaveState, SceneHotspot } from '../src/types';
import { getDefaultWorldCodex, isCodexEntryUnlocked } from '../src/data/codexData';
import {
  applyChoice, createInitialState, inspectSceneHotspot, loadSaveSlot, migrateSaveState, rollbackToChapterSnapshot,
} from '../src/engine/gameEngine';
import { carryRunRolls, getChoiceRoll, recordChoiceRoll } from '../src/engine/choiceRolls';
import { canInspectHotspot, isHotspotVisible } from '../src/engine/hotspotAvailability';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';
import { ensureCodexTrackingInitialized, processStateCodexUnlocks, useGameStore } from '../src/store/gameStore';
import { CodexModal } from '../src/ui/CodexModal';

const velen = WORLDS.vaelen;
const vault = velen.scenes.v_prologue_salt_vault;
const crossing = velen.scenes.v_prologue_crossing;
const wreck = crossing.hotspots!.find(h => h.id === 'hotspot-crossing-wreck')!;
const oars = crossing.choices.find(c => c.id === 'c_crossing_row_hard')!;
const watch = crossing.choices.find(c => c.id === 'c_crossing_recon_citadel')!;
const ask = vault.choices.find(c => c.id === 'c_vault_ask_brother')!;
const parapet = velen.scenes.v_causeway_entrance.hotspots!.find(h => h.id === 'hotspot-v1')!;
const gong = velen.scenes.v_sentinel_defeated.hotspots!.find(h => h.id === 'hotspot-sentinel-gong')!;
const arrive = () => applyChoice(velen, ask, createInitialState(velen)).nextState;
const known = (state: GameSaveState) => WORLDS[state.worldId].codex!.filter(entry =>
  isCodexEntryUnlocked(entry, state)
).map(entry => entry.id);

test('one known starting record per world; starting items are not discoveries', () => {
  const starts = { vaelen: 'cx_vance', vespera: 'cx_vane_case', astral: 'cx_alcyon_corvette' };
  for (const [id, starter] of Object.entries(starts)) {
    const world = WORLDS[id];
    const state = createInitialState(world);
    assert.deepEqual(known(state), [starter]);
    const misleading: CodexEntry = {
      id: 'hidden', title: 'Unknown', category: 'Секреты', content: 'Hidden',
      relatedScenes: [state.currentSceneId], relatedItems: state.inventory.map(i => i.id), unlockFlag: 'secret',
    };
    assert.equal(isCodexEntryUnlocked(misleading, { ...state, flags: { secret: false } }), false);
    assert.equal(isCodexEntryUnlocked(misleading, { ...state, flags: { secret: true } }), true);
  }
  assert.deepEqual(getDefaultWorldCodex('missing'), []);
  const comet = WORLDS.astral.initialInventory.find(i => i.id === 'relic-comet-shard')!;
  assert.doesNotMatch(comet.description + comet.loreNote, /дракон|Вьярэль|Сиэль/iu);
});

test('each codex trigger is emitted by its own world, not a side document or another world', () => {
  const ids = new Set<string>();
  for (const world of Object.values(WORLDS)) {
    const flags = new Set<string>();
    for (const scene of Object.values(world.scenes)) {
      for (const choice of scene.choices || []) {
        for (const effect of [choice.effect, choice.skillCheck?.passEffect, choice.skillCheck?.failEffect]) {
          for (const flag of effect?.flagsSet || []) flags.add(flag);
        }
      }
      for (const spot of scene.hotspots || []) if (spot.rewardFlag) flags.add(spot.rewardFlag);
    }
    for (const entry of world.codex!) {
      assert(!ids.has(entry.id), 'duplicate: ' + entry.id);
      ids.add(entry.id);
      assert(entry.isStarter || entry.unlockFlag || entry.anyUnlockFlags?.length || entry.afterScenes?.length, entry.id);
      if (entry.unlockFlag) assert(flags.has(entry.unlockFlag), entry.id);
      for (const f of entry.anyUnlockFlags || []) assert(flags.has(f), entry.id + ': ' + f);
      for (const sceneId of entry.afterScenes || []) assert(world.scenes[sceneId], entry.id + ': ' + sceneId);
    }
  }
});

test('codex DOM contains no sealed articles, hints or hidden titles on the first page', () => {
  const markup = renderToStaticMarkup(createElement(CodexModal, { world: velen, flags: {}, onClose() {} }));
  assert.match(markup, /Кейлен Вэнс/);
  for (const entry of velen.codex!.filter(e => !e.isStarter)) {
    assert(!markup.includes(entry.title), entry.id);
    assert(!markup.includes(entry.content), entry.id);
    assert(!markup.includes(entry.id), entry.id);
  }
});

test('crossing arrival ≠ completed scene: letter and rules open independently, once', () => {
  const landing = ensureCodexTrackingInitialized('vaelen', arrive());
  assert.deepEqual(known(landing), ['cx_vance', 'cx_sera']);
  const result = inspectSceneHotspot(wreck, landing, 20);
  assert(result.success);
  const discovered = processStateCodexUnlocks('vaelen', result.nextState);
  assert.deepEqual(discovered.codexToasts.map(t => t.codexEntry?.id), ['cx_pilgrim_letter']);
  assert.deepEqual(processStateCodexUnlocks('vaelen', discovered.updatedState).codexToasts, []);
  assert(!known(result.nextState).includes('cx_three_rules'));
  assert(known(applyChoice(velen, watch, discovered.updatedState).nextState).includes('cx_three_rules'));
  const missed = applyChoice(velen, watch, landing).nextState;
  assert(known(missed).includes('cx_three_rules'));
  assert(!known(missed).includes('cx_pilgrim_letter'));
  assert(!known({ ...missed, readCodexEntryIds: ['cx_salt_mara'] }).includes('cx_salt_mara'));
});

test('meeting the gatekeeper, holding a cipher, or finding the comet does not reveal final facts', () => {
  const v = { ...arrive(), flags: { knows_eirik_name: true, suspicious_archive: true } };
  for (const id of ['cx_hollow_sentinel', 'cx_salt_mara', 'cx_prima_meliora', 'cx_secret_restored_memory']) {
    assert(!known(v).includes(id), id);
  }
  assert(!known({ ...v, flags: { read_ledger: true } }).includes('cx_hollow_sentinel'));
  assert(known({ ...v, flags: { saw_ledger_entry: true } }).includes('cx_hollow_sentinel'));
  assert(known({ ...v, flags: { mara_remembered: true } }).includes('cx_salt_mara'));
  const ves = createInitialState(WORLDS.vespera);
  assert(!known({ ...ves, flags: { clue_hale_ordered: true, clue_time_trade: true } }).includes('cx_telegram'));
  const sky = createInitialState(WORLDS.astral);
  const found = { ...sky, flags: { father_truth: true, orion_exposed: true } };
  assert(known(found).includes('cx_orion_siel'));
  assert(!known(found).includes('cx_secret_return'));
  assert(known({ ...found, flags: { ending_true_return: true } }).includes('cx_secret_return'));
});

test('preconditions hide a marker without spending its roll; zero-quantity items cannot open it', () => {
  const initial = { ...createInitialState(velen), currentSceneId: 'v_sentinel_defeated' };
  assert(!isHotspotVisible(gong, initial));
  const premature = inspectSceneHotspot(gong, initial, 20);
  assert(!premature.success);
  assert.deepEqual(premature.nextState.choiceRolls, initial.choiceRolls);
  assert.deepEqual(premature.nextState.inventory, initial.inventory);
  const eligible = { ...premature.nextState, flags: { eirik_at_peace: true } };
  assert(canInspectHotspot(gong, eligible));
  const locked: SceneHotspot = { ...gong, requiredItem: initial.inventory[0].id };
  assert(!canInspectHotspot(locked, { ...eligible, inventory: [{ ...initial.inventory[0], quantity: 0 }] }));
  assert(canInspectHotspot(locked, eligible));
  const found = inspectSceneHotspot(gong, eligible, 20);
  assert(found.success);
  assert(known(found.nextState).includes('cx_sentinel_gong'));
  assert(!found.nextState.flags.shard_name);
  assert(!found.nextState.inventory.some(i => i.id === 'shard-name'));
  assert(!canInspectHotspot(gong, found.nextState));
});

test('one hotspot grants a bandage and healing only once; d20 failure cannot be retried after save/load', () => {
  const start = applyChoice(velen, watch, arrive()).nextState;
  const injured = { ...start, stats: { ...start.stats, health: start.stats.maxHealth - 20 } };
  const quantity = (s: GameSaveState) => s.inventory.find(i => i.id === parapet.rewardItem!.id)?.quantity ?? 0;
  const pass = inspectSceneHotspot(parapet, injured, 20);
  assert(pass.success);
  assert.equal(quantity(pass.nextState), quantity(injured) + 1);
  assert.equal(pass.nextState.stats.health, injured.stats.health + 15);
  assert.strictEqual(inspectSceneHotspot(parapet, pass.nextState, 20).nextState, pass.nextState);
  const fail = inspectSceneHotspot(parapet, injured, 1);
  assert(!fail.success);
  const loaded = migrateSaveState(JSON.parse(JSON.stringify(fail.nextState)), velen);
  assert.equal(loaded.hotspotsStatus[parapet.id], 'failed');
  assert(!canInspectHotspot(parapet, loaded));
  assert.strictEqual(inspectSceneHotspot(parapet, loaded, 20).nextState, loaded);
  assert.equal(quantity(loaded), quantity(injured));
  assert.equal(loaded.stats.health, injured.stats.health);
});

test('choice and hotspot rolls survive chapter rollback without carrying knowledge or rewards', () => {
  const landing = arrive();
  assert.throws(() => recordChoiceRoll(landing, oars, 0), RangeError);
  assert.throws(() => recordChoiceRoll(landing, oars, 20.5), RangeError);
  assert.strictEqual(recordChoiceRoll(landing, watch, 14), landing);
  const rolled = recordChoiceRoll(landing, oars, 1);
  assert.strictEqual(recordChoiceRoll(rolled, oars, 20), rolled);
  const inspected = inspectSceneHotspot(wreck, rolled, 1);
  assert(!inspected.success);
  const back = rollbackToChapterSnapshot(velen, velen.chapters![0].id, inspected.nextState);
  assert(back.success);
  assert.deepEqual(known(back.nextState), ['cx_vance']);
  const again = applyChoice(velen, ask, back.nextState).nextState;
  assert.equal(getChoiceRoll(again, oars), 1);
  assert(!inspectSceneHotspot(wreck, again, 20).success);
  assert.equal(getChoiceRoll(arrive(), oars), undefined);
});

test('store commits before animation, survives Esc, reload, rewind and clears the previous timeline', t => {
  const storage = new Map<string,string>();
  const priorStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const previous = useGameStore.getState();
  t.after(() => {
    useGameStore.setState(previous, true);
    if (priorStorage) Object.defineProperty(globalThis, 'localStorage', priorStorage);
    else Reflect.deleteProperty(globalThis, 'localStorage');
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  }});
  const get = useGameStore.getState;
  const landing = ensureCodexTrackingInitialized('vaelen', arrive());
  useGameStore.setState({ state: landing, worldId: 'vaelen', showWorldSelect: false, aiArtEnabled: false });
  get().markCodexEntryRead('cx_hollow_sentinel');
  get().markCodexEntryRead('cx_alcyon_corvette');
  assert.deepEqual(get().state.readCodexEntryIds, landing.readCodexEntryIds);
  get().inspectHotspot(gong);
  assert.strictEqual(get().state, landing);
  get().makeChoice(oars);
  const committed = get().activeSkillCheck!;
  assert(!committed.replayed);
  get().makeChoice(watch);
  assert.equal(get().state.currentSceneId, crossing.id);
  assert.strictEqual(get().activeSkillCheck, committed);
  const saved = loadSaveSlot('vaelen')!;
  assert.equal(getChoiceRoll(saved, oars), committed.roll);
  assert.deepEqual(saved.stats, landing.stats);
  assert.equal(saved.currentSceneId, crossing.id);
  get().cancelSkillCheck();
  assert.equal(get().activeSkillCheck, null);
  get().makeChoice(oars);
  assert(get().activeSkillCheck!.replayed);
  assert.equal(get().activeSkillCheck!.roll, committed.roll);
  get().cancelSkillCheck();
  get().loadStateFromSave(landing);
  assert.equal(getChoiceRoll(get().state, oars), committed.roll);
  get().loadStateFromSave(saved);
  get().makeChoice(oars);
  assert(get().activeSkillCheck!.replayed);
  assert.equal(get().activeSkillCheck!.roll, committed.roll);
  const expected = applyChoice(velen, resolveSkillChoice(oars, passesCheck(committed, saved.attributes, committed.roll)), saved);
  get().completeSkillCheck();
  assert.deepEqual(get().state.stats, expected.nextState.stats);
  assert.deepEqual(get().state.flags, expected.nextState.flags);
  const completed = get().state;
  get().completeSkillCheck();
  get().makeChoice(oars);
  assert.strictEqual(get().state, completed);
  assert.equal(get().activeSkillCheck, null);
  assert.equal(get().state.currentSceneId, 'v_causeway_entrance');
  get().rewindChoice();
  assert.equal(get().state.currentSceneId, crossing.id);
  assert.equal(getChoiceRoll(get().state, oars), committed.roll);
  assert.equal(get().outcomeCard, null);
  assert.equal(get().companionToast, null);
  assert(!known(get().state).includes('cx_three_rules'));
  assert(get().rollbackToChapter(velen.chapters![0].id));
  assert.deepEqual(known(get().state), ['cx_vance']);
  assert.deepEqual(get().notifications.map(n => n.id.split('-')[1]), ['rollback']);
  get().restartWorld();
  assert.deepEqual(get().state.choiceRolls ?? {}, {});
});

test('legacy Astral saves refresh prose, not spent charges, deleted items or snapshots', () => {
  const sky = WORLDS.astral;
  const template = sky.initialInventory.find(item => item.id === 'relic-comet-shard')!;
  const before = createInitialState(sky);
  const id = Object.keys(before.chapterSnapshots!)[0];
  const old = { ...template, description: 'legacy', loreNote: 'spoiler', quantity: 1, charges: 0 };
  before.inventory = before.inventory.map(i => i.id === template.id ? old : i);
  before.chapterSnapshots![id].inventory = [{ ...old, charges: 1 }];
  for (const schemaVersion of [2, 3]) {
    const after = migrateSaveState({ ...before, schemaVersion }, sky);
    const refreshed = after.inventory.find(item => item.id === template.id);
    assert.deepEqual(refreshed, { ...old, description: template.description, loreNote: template.loreNote });
    assert.deepEqual(after.chapterSnapshots![id].inventory, [{ ...refreshed, charges: 1 }]);
    assert.deepEqual(migrateSaveState({ ...before, inventory: [], schemaVersion }, sky).inventory, []);
    assert.equal(before.chapterSnapshots![id].inventory[0].loreNote, 'spoiler');
  }
});

test('restoring an earlier export keeps the same run’s dice only, never its future discoveries', () => {
  const prior = arrive();
  const chapterId = velen.chapters![0].id;
  const later = inspectSceneHotspot(wreck, recordChoiceRoll(prior, oars, 4), 20).nextState;
  const loaded = carryRunRolls(later, prior, chapterId);
  assert.equal(getChoiceRoll(loaded, oars), 4);
  assert.deepEqual(loaded.choiceRolls, later.choiceRolls);
  assert.deepEqual(loaded.inventory, prior.inventory);
  assert.deepEqual(loaded.flags, prior.flags);
  assert(!known(loaded).includes('cx_pilgrim_letter'));
  assert.strictEqual(carryRunRolls(later, prior, undefined), prior);
  const fresh = createInitialState(velen);
  fresh.chapterSnapshots![chapterId].timestamp = prior.chapterSnapshots![chapterId].timestamp! + 1;
  assert.strictEqual(carryRunRolls(later, fresh, chapterId), fresh);
  const other = createInitialState(WORLDS.astral);
  assert.strictEqual(carryRunRolls(later, other, chapterId), other);
});
