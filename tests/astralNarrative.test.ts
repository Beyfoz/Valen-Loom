import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS } from '../src/worlds';
import type { GameSaveState } from '../src/types';
import { createInitialState, migrateSaveState, rollbackToChapterSnapshot } from '../src/engine/gameEngine';
import { getScenePages } from '../src/engine/pages';
import { isCodexEntryUnlocked } from '../src/data/codexData';
import { availableSteps, stepRoute } from '../scripts/storyTraversal';

// Follow the composed book without injected items, switches or chapter presets.
const world = WORLDS.astral;
const start = () => createInitialState(world);
const ids = (s: GameSaveState) => availableSteps(world, s).map(step => step.id);
const pages = (s: GameSaveState) => getScenePages(world.scenes[s.currentSceneId], s).map(p => p.text).join(' ');
const knows = (s: GameSaveState, id: string) => isCodexEntryUnlocked(world.codex!.find(entry => entry.id === id)!, s);
const owns = (s: GameSaveState, id: string) => s.inventory.some(i => i.id === id && i.quantity > 0);
function go(s: GameSaveState, ...actions: string[]) {
  for (const id of actions) {
    const step = availableSteps(world, s).find(x => x.id === id && (x.roll === undefined || x.roll === 20));
    assert.ok(step, id + ' is not possible at ' + s.currentSceneId);
    const next = stepRoute(world, s, step);
    assert.ok(next, 'Invalid transition for ' + id);
    s = next;
  }
  return s;
}

const toWhale = ['c_harbor_toast_father', 'c_crew_choose_tavi', 'c_astral_upper_current', 'c_graveyard_follow_song'];
const toLotus = [...toWhale, 'c_song_sing_until_dawn', 'c_lotus_accept_hospitality'];
const toSiren = [...toLotus, 'c_feast_drink_dew', 'c_dream_break_vision'];
const toSpire = [...toSiren, 'c_siren_hold_orion', 'c_ambush_parley'];
const toGarden = ['c_spire_align_mirrors', 'c_spire_to_selestia_garden'];
const toConfession = [...toSpire, ...toGarden, 'c_garden_read_all_names', 'c_truth_confront_orion'];
const toGates = [...toConfession, 'c_confession_forgive'];
const toPier = ['c_gates_leviathan_truth', 'c_truth_commune_proceed'];
const toBeacon = [...toGates, ...toPier, 'c_beyond_direct_ascent'];
const shortCrossing = ['c_harbor_toast_wind', 'c_crew_choose_kryazh', 'c_astral_dive_current',
  'c_plasma_repaired', 'c_spire_manual_approach', 'c_spire_sail_gates', 'c_gates_audacious_ram'];
const finales = ['c_end_return_song', 'c_end_fleet_pact', 'c_end_free_sky', 'c_end_beacon_ignite',
  'c_end_merge_song', 'c_end_constellations_rebirth'];

test('Archipelago: the dive shows Lyra ordering a rescue with her injured hand still bandaged', () => {
  const dive = go(start(), ...shortCrossing.slice(0, 4));
  assert.equal(dive.currentSceneId, 'astral_spire_approach');
  assert.match(pages(dive), /Клади сходни.*здоровой рукой.*Две ночи/);
  assert.doesNotMatch(pages(dive), /Вор|Флот|Двое суток возили/);
  const surface = go(start(), ...toWhale.slice(0, 3), 'c_graveyard_fly_spire');
  assert.equal(surface.currentSceneId, dive.currentSceneId);
  assert.match(pages(surface), /Двое суток возили/);
  assert.doesNotMatch(pages(surface), /Клади сходни/);
  const late = go(start(), ...toSpire);
  assert.equal(late.currentSceneId, dive.currentSceneId);
  assert.doesNotMatch(pages(late), /Клади сходни|Двое суток возили/);
});

test('Archipelago: six genuine decisions survive one trip to the dais and use one and only one shard', () => {
  const before = go(start(), ...toBeacon);
  const onDais = go(before, 'c_end_inspect_ancient_dais');
  const after = go(onDais, 'c_dais_rejoin');
  assert.ok(!ids(after).includes('c_end_inspect_ancient_dais'));
  assert.ok(!knows(after, 'cx_secret_return'));
  const destinations = new Set<string>();
  for (const id of finales) {
    assert.ok(ids(before).includes(id) && ids(after).includes(id), id);
    const end = go(after, id);
    assert.ok(world.scenes[end.currentSceneId].isEnding);
    destinations.add(end.currentSceneId);
    assert.ok(!owns(end, 'relic-comet-shard'));
    assert.equal(owns(end, 'item-thread-of-names'), id !== 'c_end_return_song');
    assert.equal(knows(end, 'cx_secret_return'), id === 'c_end_return_song');
    const q = end.quests.find(a => a.id === 'quest-celestial-haven')!;
    assert.equal(q.subQuests.find(a => a.id === 'sub-beacon-light')!.status, 'completed');
  }
  assert.equal(destinations.size, 6);
  assert.ok(owns(after, 'relic-comet-shard'));
  assert.ok(owns(after, 'item-thread-of-names'));
});

test('Archipelago: the sirens can name Siel but cannot authenticate him for the Codex', () => {
  const whale = go(start(), ...toWhale);
  assert.ok(!knows(whale, 'cx_harpoon_star'));
  const feast = go(whale, 'c_song_sing_until_dawn', 'c_lotus_accept_hospitality');
  assert.ok(knows(feast, 'cx_harpoon_star'));
  assert.ok(!knows(feast, 'cx_idris_solis'));
  const siren = go(feast, 'c_feast_refuse_dew', 'c_dream_break_vision');
  assert.ok(knows(siren, 'cx_idris_solis'));
  const dossier = go(siren, 'c_siren_demand_name', 'c_ambush_parley', ...toGarden, 'c_garden_read_all_names');
  for (const entry of ['cx_orion_siel', 'cx_silent_vault_order']) {
    assert.ok(!knows(dossier, entry));
    assert.ok(knows(go(dossier, 'c_truth_confront_orion'), entry));
  }
});

test('Archipelago: one remembered name, the harpoon or an armed passage cannot stand in for listening', () => {
  const one = go(start(), ...toSpire, ...toGarden, 'c_garden_hurry_observatory', 'c_truth_confront_orion', 'c_confession_forgive');
  assert.ok(one.flags.sang_names && one.flags.name_celest);
  assert.ok(!ids(one).includes('c_gates_use_thread'));
  assert.ok(!ids(go(one, ...toPier, 'c_beyond_direct_ascent')).includes('c_end_return_song'));
  const harpoon = go(start(), ...toWhale, 'c_song_draw_harpoon', ...toBeacon.slice(toWhale.length + 1));
  assert.ok(harpoon.flags.father_truth && harpoon.flags.name_whale_mother_lost);
  assert.ok(!ids(harpoon).includes('c_end_return_song'));
  const full = go(start(), ...toGates);
  for (const passage of [['c_gates_use_thread'], ['c_gates_wind_prism', 'c_leviathan_prism_pass'], toPier]) {
    assert.ok(ids(go(full, ...passage, 'c_beyond_direct_ascent')).includes('c_end_return_song'));
  }
  assert.ok(!ids(go(full, 'c_gates_admiral_seal', 'c_beyond_direct_ascent')).includes('c_end_return_song'));
});

test('Archipelago: the Fleet needs real negotiations. A rumour grants neither a seal nor a contract', () => {
  const bypass = go(start(), ...shortCrossing);
  for (const entry of ['cx_idris_solis', 'cx_vyarel', 'cx_orion_siel', 'cx_harpoon_star', 'cx_admiral_vor'])
    assert.ok(!knows(bypass, entry), entry);
  const ascent = go(bypass, 'c_beyond_direct_ascent');
  assert.ok(!ids(ascent).includes('c_end_fleet_pact'));
  assert.ok(knows(ascent, 'cx_silver_fleet') && !knows(ascent, 'cx_admiral_vor'));
  const fleet = world.codex!.find(entry => entry.id === 'cx_silver_fleet')!.content;
  assert.doesNotMatch(fleet, /переселенц|эвакуаци|тысяч/i);
  assert.match(fleet, /«Вектор».*последним/);
  const promised = go(bypass, 'c_beyond_admiral_parley', 'c_admiral_deal_trade');
  assert.ok(ids(promised).includes('c_end_fleet_pact') && owns(promised, 'relic-comet-shard'));
  const rumour = go(start(), ...toLotus, 'c_feast_question_lotus', 'c_dream_break_vision', 'c_siren_hold_orion',
    'c_ambush_slip_away', 'c_spire_align_mirrors', 'c_spire_sail_gates');
  assert.ok(!owns(rumour, 'item-admiral-seal') && !ids(rumour).includes('c_gates_admiral_seal'));
  assert.ok(!ids(go(rumour, 'c_gates_audacious_ram', 'c_beyond_direct_ascent')).includes('c_end_fleet_pact'));
  const refused = go(start(), ...toGates, ...toPier, 'c_beyond_admiral_parley', 'c_admiral_refuse_honor');
  assert.ok(owns(refused, 'item-admiral-seal'));
  assert.ok(!ids(refused).includes('c_end_fleet_pact'));
});

test('Archipelago: both optional inspections have earned, non-repeatable callbacks', () => {
  const ticket = go(start(), 'ast_dock_ticket');
  assert.ok(!ids(ticket).includes('ast_dock_ticket'));
  const lighthouse = [...toBeacon, 'c_end_beacon_ignite'];
  assert.match(pages(go(ticket, ...lighthouse)), /вспомнила про тросы/);
  assert.doesNotMatch(pages(go(start(), ...lighthouse)), /вспомнила про тросы/);
  const spire = go(start(), ...toSpire);
  const list = go(spire, 'ast_steps_manifest');
  assert.ok(!ids(list).includes('ast_steps_manifest'));
  const toAdmiral = ['c_spire_manual_approach', 'c_spire_sail_gates', 'c_gates_audacious_ram', 'c_beyond_admiral_parley'];
  assert.match(pages(go(list, ...toAdmiral)), /знакомый дом номер восемь/);
  assert.doesNotMatch(pages(go(spire, ...toAdmiral)), /знакомый дом номер восемь/);
});

test('Archipelago: Orion does not take a watch with a captain who blamed him', () => {
  const arrival = go(start(), ...toConfession);
  const sameJourney = [...toPier, 'c_beyond_direct_ascent', 'c_end_merge_song'];
  const apart = go(arrival, 'c_confession_blame', ...sameJourney);
  const together = go(arrival, 'c_confession_forgive', ...sameJourney);
  assert.match(pages(apart), /Орион уходит последним/);
  assert.doesNotMatch(pages(apart), /Вахта по четыре часа/);
  assert.match(pages(together), /Вахта по четыре часа/);
  assert.doesNotMatch(pages(together), /Орион уходит последним/);
});

test('Archipelago: the fast route saves its own second night, skips III and IV, and always saves the mirrors', () => {
  const chapters = world.chapters!;
  const fast = go(start(), ...shortCrossing, 'c_beyond_direct_ascent');
  const loaded = migrateSaveState(JSON.parse(JSON.stringify(fast)), world);
  assert.deepEqual(Object.keys(loaded.chapterSnapshots!), [0, 1, 4, 5, 6].map(i => chapters[i].id));
  const fifth = rollbackToChapterSnapshot(world, chapters[4].id, loaded);
  assert.ok(fifth.success);
  assert.equal(fifth.nextState.currentSceneId, 'astral_spire_approach');
  assert.ok(!fifth.nextState.flags.has_celestial_chart);
  const rewind = rollbackToChapterSnapshot(world, chapters[1].id, fifth.nextState);
  assert.ok(rewind.success);
  const actual = rewind.nextState;
  assert.equal(actual.currentSceneId, 'astral_plasma_dive');
  assert.equal(actual.history.at(-1), actual.currentSceneId);
  assert.deepEqual(actual.stats, go(start(), ...shortCrossing.slice(0, 3)).stats);
  assert.deepEqual(Object.keys(actual.chapterSnapshots!), [chapters[0].id, chapters[1].id]);
  assert.ok(!knows(actual, 'cx_harpoon_star'));
  const long = go(start(), ...toBeacon);
  assert.equal(long.chapterSnapshots![chapters[1].id].sceneId, 'astral_whale_graveyard');
  assert.deepEqual(Object.keys(long.chapterSnapshots!), chapters.map(c => c.id));
});
