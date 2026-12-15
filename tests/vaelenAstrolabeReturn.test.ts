import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS } from '../src/worlds';
import { createInitialState } from '../src/engine/gameEngine';
import { getScenePages } from '../src/engine/pages';
import { availableSteps, stepRoute } from '../scripts/storyTraversal';
import { hasGuaranteedSceneText } from '../scripts/storyDefinitions';

const world = WORLDS.vaelen;
type Save = ReturnType<typeof createInitialState>;
const start = () => createInitialState(world);
function go(state: Save, ...ids: string[]): Save {
  for (const id of ids) {
    const step = availableSteps(world, state).find(s => s.id === id && (s.roll === undefined || s.roll === 20));
    assert.ok(step, `${id} is not available in ${state.currentSceneId}`);
    const next = stepRoute(world, state, step);
    assert.ok(next, id);
    state = next;
  }
  return state;
}
const currentPages = (s: Save) => getScenePages(world.scenes[s.currentSceneId], s).map(p => p.text);
const pageKeys = (s: Save) => getScenePages(world.scenes[s.currentSceneId], s).map(p => p.sourceKey);
const shardCounts = (s: Save) => ['shard-lullaby', 'shard-oath', 'shard-name']
  .map(id => s.inventory.find(item => item.id === id)?.quantity ?? 0);
const choices = (s: Save) => availableSteps(world, s).filter(p => p.id.startsWith('c_')).map(p => p.id);
const opening = ['c_vault_trust_silent', 'c_crossing_talk_rules', 'c_causeway_open_seal'];
const returnToDais = (s: Save) => go(s, 'c_dais_consult_king', 'c_king_heard');
const establishedOptions = [
  'c_ending_shatter', 'c_ending_ascend', 'c_ending_seal', 'c_dais_vance_watch',
];

test('Velen: the king returns a prepared party to the rings without replaying the entrance', () => {
  const first = go(start(), ...opening, 'c_sluice_to_chapel', 'c_chapel_to_isolde',
    'c_isolde_sing_lullaby', 'c_script_read_codex', 'c_codex_check_omission',
    'c_truth_confront_sera', 'c_confess_forgive', 'hotspot-ledger-vance',
    'c_archives_to_crypt', 'c_crypt_oath_shard', 'c_archives_to_crypt', 'c_crypt_leave_respect',
    'c_chasm_call_eirik_name', 'c_recall_to_resolution', 'c_defeated_take_shard_name',
    'c_sanctum_to_prima', 'c_prima_let_sera_answer');
  assert.equal(first.currentSceneId, 'v_astrolabe_dais');
  const openingPages = currentPages(first);
  assert.deepEqual(pageKeys(first), ['r0', 'r1', 'r5', 'r6', 'r8', 'r9']);
  assert.deepEqual(shardCounts(first), [1, 1, 1]);
  assert.match(openingPages[0], /под синей чертой, мой дом.*попросите Кейлена сами/);
  assert.match(openingPages[1], /пропускает вас/);
  assert.match(openingPages[2], /скелет в венце/);
  assert.match(openingPages[3], /внутреннем кольце.*ладони Держатель.*внешнего обода.*губы короля/);
  assert.match(openingPages[4], /запаять кольца.*Гавани переживут прилив/);
  assert.match(openingPages[5], /гонгу на мосту.*бронзовый трос.*сменить брата.*памятью/);
  const oldChoices = choices(first);
  assert.ok(oldChoices.includes('c_dais_consult_king'));
  assert.ok(!oldChoices.includes('c_dais_true_return'));
  const back = returnToDais(first);
  assert.equal(back.currentSceneId, first.currentSceneId);
  assert.ok(back.flags.heard_king);
  const backPages = currentPages(back);
  assert.equal(backPages.length, 2);
  assert.deepEqual(pageKeys(back), ['r10', 'r11']);
  assert.deepEqual(shardCounts(back), [1, 1, 1]);
  assert.match(backPages[0], /Голос короля стихает.*первый оборот.*всё прошлое/);
  assert.match(backPages[1], /Три осколка.*противовес/);
  assert.ok(backPages.every(p => !openingPages.includes(p)));
  const newChoices = choices(back);
  for (const option of establishedOptions) assert.ok(oldChoices.includes(option) && newChoices.includes(option), option);
  assert.ok(!newChoices.includes('c_dais_consult_king'));
  assert.ok(newChoices.includes('c_dais_true_return'));
  const ending = go(back, 'c_dais_true_return');
  assert.equal(ending.currentSceneId, 'v_ending_return');
  assert.deepEqual(shardCounts(ending), [0, 0, 0]);
});

test('Velen: an unprepared party still sees the initial clue and a single return page', () => {
  const first = go(start(), ...opening, 'c_sluice_to_barracks', 'c_barracks_read_aloud', 'c_sluice_to_scriptorium', 'c_script_forward_abyss',
    'c_chasm_call_eirik_name', 'c_recall_to_resolution', 'c_defeated_proceed_sanctum',
    'c_sanctum_to_prima', 'c_prima_sway');
  assert.equal(first.currentSceneId, 'v_astrolabe_dais');
  assert.deepEqual(shardCounts(first), [0, 0, 0]);
  assert.match(currentPages(first).join(' '), /скелет в венце.*внешнего обода.*шевелящиеся губы короля/);
  const back = returnToDais(first);
  assert.equal(currentPages(back).length, 1);
  assert.deepEqual(pageKeys(back), ['r10']);
  assert.match(currentPages(back)[0], /Голос короля стихает.*внешнего обода/);
  assert.ok(!currentPages(first).includes(currentPages(back)[0]));
  assert.ok(!choices(back).includes('c_dais_true_return'));
  assert.ok(!choices(back).includes('c_dais_consult_king'));
});

test('Conditional prose validation still rejects scenes with a hidden state', () => {
  const away = { text: 'Before', forbiddenFlags: ['heard_king'] };
  const back = { text: 'After', requiredFlags: ['heard_king'] };
  assert.ok(hasGuaranteedSceneText([], [away, back]));
  assert.ok(!hasGuaranteedSceneText([], [away]));
  assert.ok(!hasGuaranteedSceneText([], [away, { ...back, minRelationship: 1 }]));
  assert.ok(!hasGuaranteedSceneText([], [away, { ...back, hasItem: 'seal' }]));
  assert.ok(!hasGuaranteedSceneText([], [away, { ...back, text: ' ' }]));
});
