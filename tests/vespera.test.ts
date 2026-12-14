import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS } from '../src/worlds';
import type { GameSaveState, SceneChoice } from '../src/types';
import { isCodexEntryUnlocked } from '../src/data/codexData';
import { applyChoice, canMakeChoice, createInitialState, inspectSceneHotspot, useItemDirectly } from '../src/engine/gameEngine';
import { getChoiceRoll, recordChoiceRoll } from '../src/engine/choiceRolls';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';
import { getScenePages } from '../src/engine/pages';

const world = WORLDS.vespera;
const start = () => createInitialState(world);
const scene = (s: GameSaveState) => world.scenes[s.currentSceneId];
const visible = (s: GameSaveState) => getScenePages(scene(s), s).map(p => p.text).join(' ');
const knows = (s: GameSaveState, id: string) => {
  const entry = world.codex!.find(e => e.id === id);
  assert(entry, id);
  return isCodexEntryUnlocked(entry, s);
};
const options = (s: GameSaveState) => scene(s).choices.filter(c => canMakeChoice(c, s, world).allowed);
function next(s: GameSaveState, choice: SceneChoice, roll = 20) {
  if (!choice.skillCheck) return applyChoice(world, choice, s).nextState;
  const committed = recordChoiceRoll(s, choice, roll);
  const passed = passesCheck(choice.skillCheck, s.attributes, getChoiceRoll(committed, choice)!);
  return applyChoice(world, resolveSkillChoice(choice, passed), committed).nextState;
}
function play(path: string[], state = start(), roll = 20) {
  for (const id of path) {
    const choice = options(state).find(c => c.id === id);
    assert(choice, state.currentSceneId + ' -> ' + id);
    state = next(state, choice, roll);
  }
  return state;
}
function inspect(s: GameSaveState, id: string, roll = 20) {
  const spot = scene(s).hotspots?.find(h => h.id === id);
  assert(spot, s.currentSceneId + ': ' + id);
  return inspectSceneHotspot(spot, s, roll).nextState;
}
const workshop = ['c_vesp_inspect_body', 'c_take_whistle_catacombs'];
const bridge = ['c_catacomb_stealth', 'c_valve_synchronized'];
const call = ['c_boss_relic_whistle', 'c_whistle_boss_victory'];
const stop = 'c_vesp_ending_sabotage';
const restore = 'c_vesp_ending_zero_hour';
const canRestore = (s: GameSaveState) => options(s).some(c => c.id === restore);

test('Vespera: every directed choice path is playable, time advances, all case files resolve', t => {
  const scenes = new Set<string>();
  const choices = new Set<string>();
  const outcomes = new Map<string, number>();
  // All non-item-use paths without optional examinations. The single skill
  // check branches at both outcomes; optional evidence is exercised below.
  function visit(s: GameSaveState, previous = -1) {
    const here = scene(s);
    scenes.add(here.id);
    const match = /([0-2]\d):([0-5]\d)$/.exec(here.location);
    assert(match, here.id);
    let time = +match[1] * 60 + +match[2];
    if (time < 12 * 60) time += 24 * 60;
    assert(time > previous, here.id);
    assert.equal(new Set(s.inventory.map(i => i.id)).size, s.inventory.length);
    for (const item of s.inventory) if (item.category !== 'Consumable') assert.equal(item.quantity, 1, item.id);
    if (here.isEnding) {
      const key = s.flags.vesp_zero_hour ? 'zero-hour variation' : here.id;
      outcomes.set(key, 1 + (outcomes.get(key) || 0));
      if (!here.endingType?.startsWith('defeat')) {
        assert.equal(s.quests[0].status, 'completed', JSON.stringify(s.quests));
        assert(knows(s, 'cx_vesp_hale'));
      } else {
        assert(!knows(s, 'cx_vesp_hale'));
        assert(!knows(s, 'cx_vesp_father'));
      }
      return;
    }
    assert(!knows(s, 'cx_vesp_hale'));
    assert.equal(knows(s, 'cx_vesp_father'), here.id === 'vesp_cathedral_dais');
    assert.equal(knows(s, 'cx_vesp_tube'), here.id === 'vesp_cathedral_dais');
    const moves = options(s);
    assert(moves.length, here.id);
    for (const c of moves) {
      choices.add(c.id);
      for (const roll of c.skillCheck ? [1, 20] : [20]) visit(next(s, c, roll), time);
    }
  }
  visit(start());
  assert.deepEqual(scenes, new Set(Object.keys(world.scenes)));
  assert.deepEqual(choices, new Set(Object.values(world.scenes).flatMap(n => n.choices.map(c => c.id))));
  assert.equal(outcomes.size, 6);
  t.diagnostic(JSON.stringify({scenes: scenes.size, choices: choices.size, outcomes: Object.fromEntries(outcomes)}));
});

test('Vespera: proof requires actual investigation; wrong and premature inferences are not filed', () => {
  const s = start();
  assert.doesNotMatch(JSON.stringify(s.quests), /Секундант|остаток жизни|обратный ход/);
  assert.match(visible(s), /без десяти восемь/);
  assert(!knows(s, 'cx_pendulum_core'));
  assert(!knows({ ...s, flags: { clue_time_trade: true } }, 'cx_vesp_hale'));
  const failed = inspect(s, 'vesp_watch_glass', 1);
  assert(!knows(inspect(failed, 'vesp_watch_glass', 20), 'cx_vesp_watch'));
  const room = inspect(inspect(s, 'vesp_watch_glass'), 'vesp_safe_key');
  assert(knows(room, 'cx_vesp_watch'));
  assert(knows(room, 'cx_vesp_safe'));
  const doctor = play(['c_vesp_inspect_body'], room);
  assert.match(visible(doctor), /дугу на стекле/);
  assert(!knows(doctor, 'cx_whistle'));
  const duty = play(['c_vesp_doctor_keep_evidence'], doctor);
  assert(knows(duty, 'cx_whistle'));
  assert(knows(duty, 'cx_vesp_doctor'));
  assert(!duty.inventory.some(i => i.id === 'relic-whistle'));
  assert(!knows(duty, 'cx_telegram'));
  assert(!knows(duty, 'cx_vent_trail'));
  const witness = play(['c_vesp_inspect_vents', 'c_vesp_take_witness_name']);
  assert(knows(witness, 'cx_vent_trail'));
  assert.match(visible(witness), /по словам Неда, поднялся Секундант/);
  assert.doesNotMatch(visible(witness), /совпадает с отметкой на талоне/);
  const yard = play(['c_telegram_advance'], witness);
  assert(knows(yard, 'cx_telegram'));
  assert(!knows(yard, 'cx_vesp_doctor'));
  assert(!knows(yard, 'cx_whistle'));
  const proofs = inspect(inspect(yard, 'vesp_till_roll'), 'vesp_dividend_receipt');
  assert(knows(proofs, 'cx_vesp_till'));
  assert(knows(proofs, 'cx_vesp_pruitt'));
  assert(!knows(proofs, 'cx_vesp_mary'));
  const hall = inspect(play(bridge, proofs), 'vesp_seal_imprint');
  assert(knows(hall, 'cx_vesp_mary'));
  assert(knows(hall, 'cx_vesp_stamp'));
  assert(!knows(hall, 'cx_automaton_secundant'));
  const dais = play(['c_boss_relic_chronometer', 'c_chronometer_boss_victory'], hall);
  assert.match(visible(dais), /квитанцию леди Прюитт/);
  assert.match(visible(dais), /оттиск рядом/);
  assert(knows(dais, 'cx_automaton_secundant'));
  assert(!canRestore(dais));
});

test('Vespera: restoration is an earned variation, not a fourth gallery card or a free rescue', () => {
  const dais = play([...workshop, ...bridge, ...call]);
  assert(canRestore(dais));
  assert(!canRestore({ ...dais, companionRelationship: 2 }));
  for (const id of ['relic-reverse-chronometer','relic-whistle','item-zero-tube','item-father-tube'])
    assert(!canRestore({ ...dais, inventory: dais.inventory.filter(i => i.id !== id) }), id);
  assert(!canRestore({ ...dais, flags: {...dais.flags, vesp_played_cylinder: false} }));
  const better = play([restore], dais);
  const abrupt = play([stop], dais);
  assert.equal(better.currentSceneId, abrupt.currentSceneId);
  assert.equal(better.currentSceneId, 'vesp_ending_sabotage');
  assert.equal(world.endingsList?.length, 3);
  assert(better.flags.vesp_zero_hour && !better.flags.vesp_emergency_stop);
  assert(abrupt.flags.vesp_emergency_stop && !abrupt.flags.vesp_zero_hour);
  assert.match(visible(better), /седина/);
  assert.doesNotMatch(visible(better), /лопаются окна|Не хватает двоих/);
  assert.match(visible(abrupt), /Все здесь/);
  assert.doesNotMatch(visible(abrupt), /седина|Не хватает двоих/);
  const unattended = play([...workshop, 'c_catacomb_shoot_guards', 'c_after_firefight_loot', 'c_valve_synchronized', ...call, stop]);
  assert.match(visible(unattended), /Не хватает двоих/);
});

test('Vespera: both failures have honest counterplay; the sacrificed tube is gone', () => {
  const hurt = play([...workshop, 'c_catacomb_shoot_guards', 'c_vesp_stand_surety', 'c_valve_brute']);
  assert.equal(hurt.stats.health, 35);
  assert.equal(play(['c_boss_combat_shoot'], hurt).currentSceneId, 'vesp_ending_defeat_hp');
  const treated = useItemDirectly(world, 'item-opiate-tonic', hurt).nextState;
  assert.equal(treated.inventory.find(i => i.id === 'item-opiate-tonic')!.quantity, 1);
  assert.equal(play(['c_boss_combat_shoot'], treated).stats.health, 25);
  const route = [...workshop, 'c_catacomb_overload_pipe', 'c_vesp_bridge_list', 'c_boss_bargain_sacrifice'];
  assert.equal(play(route, start(), 1).currentSceneId, 'vesp_ending_defeat_sanity');
  const survived = play(route, start(), 20);
  assert.equal(survived.stats.sanity, 35);
  assert(!survived.inventory.some(i => i.id === 'item-father-tube'));
  const dais = play(['c_sacrifice_boss_advance'], survived);
  assert(!options(dais).some(c => c.id === 'c_vesp_ending_architect'));
  assert(!canRestore(dais));
  assert(options(dais).some(c => c.id === stop));
});

test('Vespera: court testimony reflects the witness and papers the inspector actually brought', () => {
  const trial = 'c_vesp_ending_justice';
  const recorded = play([...workshop, 'c_catacomb_shoot_guards', 'c_after_firefight_loot', 'c_vesp_bridge_list', ...call, trial]);
  const first = visible(recorded);
  assert.match(first, /Свидетелю встать/);
  assert.match(first, /журнал на странице/);
  assert.match(first, /Эшби приносит/);
  assert.match(first, /свой голос/);
  assert.doesNotMatch(first, /делу номер 771|Лифтёра отпускают|Хэйл отказывается/);
  const named = play(['c_vesp_inspect_vents', 'c_vesp_take_witness_name', 'c_telegram_advance']);
  assert(visible(named).indexOf('патруль снимает') < visible(named).indexOf('на конечной'));
  const second = visible(play([...bridge, 'c_boss_combat_shoot', 'c_combat_boss_victory', trial], named));
  assert.match(second, /делу номер 771/);
  assert.match(second, /Лифтёра отпускают/);
  assert.match(second, /Хэйл отказывается/);
  assert.doesNotMatch(second, /Свидетелю встать|журнал на странице|Эшби приносит|свой голос/);
  const protectedNed = play(['c_vesp_inspect_vents', 'c_vents_advance']);
  assert.doesNotMatch(visible(protectedNed), /патруль снимает/);
  const third = visible(play([...bridge, 'c_boss_relic_chronometer', 'c_chronometer_boss_victory', trial], protectedNed));
  assert.doesNotMatch(third, /Лифтёра отпускают|Эшби приносит|делу номер 771/);
});

test('Vespera: drained healing charges do not destroy chronometer evidence or the two hands', () => {
  let s = play([...workshop, 'c_catacomb_shoot_guards', 'c_vesp_stand_surety', 'c_valve_brute']);
  for (let i = 0; i < 3; i++) s = useItemDirectly(world, 'relic-reverse-chronometer', s).nextState;
  assert.equal(s.inventory.find(i => i.id === 'relic-reverse-chronometer')?.charges, 0);
  assert.equal(s.stats.health, 95);
  assert.equal(useItemDirectly(world, 'relic-reverse-chronometer', s).nextState.stats.health, 95);
  assert(options(s).some(c => c.id === 'c_boss_relic_chronometer'));
  assert(canRestore(play(call, s)));
});

test('Vespera: two distinct local item paintings; no Vane sheet in the starting bag', async () => {
  const { getItemIllustration } = await import('../src/ui/itemIllustrations');
  const { readFile } = await import('node:fs/promises');
  const { default: sharp } = await import('sharp');
  const art = (s: GameSaveState) => s.inventory.map(getItemIllustration);
  const family = '/items/item-father-tube.webp';
  const hidden = '/items/item-zero-tube.webp';
  const gallery = play([...workshop, ...bridge, 'c_boss_relic_whistle']);
  assert(art(start()).includes(family));
  assert(!art(start()).includes(hidden));
  assert(!art(gallery).includes(hidden));
  const pair = art(play(['c_whistle_boss_victory'], gallery));
  assert(pair.includes(family) && pair.includes(hidden));
  const transferred = art(play([...workshop, ...bridge, 'c_boss_bargain_sacrifice', 'c_sacrifice_boss_advance']));
  assert(!transferred.includes(family) && transferred.includes(hidden));
  const files = await Promise.all([family, hidden].map(path => readFile(new URL('../public' + path, import.meta.url))));
  assert(!files[0].equals(files[1]));
  for (const file of files) {
    const { format, width, height } = await sharp(file).metadata();
    assert.deepEqual([format, width, height], ['webp', 480, 480]);
  }
});

test('Vespera: court receives a short emergency request before the full statement', () => {
  const confront = play([...workshop, ...bridge, ...call]);
  assert.equal(confront.currentSceneId, 'vesp_cathedral_dais');
  assert.match(visible(confront), /Если отдашь это судье, приложи свою карточку/);
  const judicial = play(['c_vesp_ending_justice'], confront);
  assert.match(visible(judicial), /В полночь.*срочное ходатайство об отсрочке.*отправляют следом/);
  const outgoing = judicial.flags.vesp_public_inquiry;
  assert.ok(outgoing);
  assert.ok(!play([stop], confront).flags.vesp_public_inquiry);
});
