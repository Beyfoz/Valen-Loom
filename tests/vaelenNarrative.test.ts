import test from 'node:test';
import assert from 'node:assert/strict';
import type { ChapterInfo, GameSaveState } from '../src/types';
import { WORLDS } from '../src/worlds';
import { createInitialState, applyChoice, canMakeChoice, inspectSceneHotspot } from '../src/engine/gameEngine';
import { getScenePages } from '../src/engine/pages';
import { passesCheck, resolveSkillChoice } from '../src/engine/skillCheck';

// Exercise the composed book, not the unpatched vaelenWorld export or a dev preset.
const book = WORLDS.vaelen;
const start = () => createInitialState(book);
type State = GameSaveState;
const scene = (s: State) => book.scenes[s.currentSceneId];
const visible = (s: State) => scene(s).choices.filter(c => canMakeChoice(c, s, book).allowed);
const ids = (s: State) => visible(s).map(c => c.id.slice(2));
const pages = (s: State) => getScenePages(scene(s), s).map(p => p.text).join(' ');
const count = (s: State, id: string) => s.inventory.find(i => i.id === id)?.quantity ?? 0;
const task = (s: State, id: string) => s.quests[0].subQuests.find(q => q.id === 'sub-' + id)?.status;

function go(s: State, ...actions: string[]): State {
  for (const action of actions) {
    // Leading ! means a natural 1. Otherwise use 20, still applying the real DC.
    const roll = action.startsWith('!') ? 1 : 20;
    const c = visible(s).find(x => x.id === 'c_' + action.replace(/^!/, ''));
    assert.ok(c, action + ' unavailable at ' + s.currentSceneId);
    const success = !c.skillCheck || passesCheck(c.skillCheck, s.attributes, roll);
    const next = applyChoice(book, resolveSkillChoice(c, success), s).nextState;
    assert.notEqual(s.currentSceneId, next.currentSceneId);
    s = next;
  }
  return s;
}

function inspect(s: State, id: string, success = true): State {
  const spot = scene(s).hotspots?.find(h => h.id === 'hotspot-' + id);
  assert.ok(spot);
  const outcome = inspectSceneHotspot(spot, s, success ? 20 : 1);
  assert.equal(outcome.success, success);
  return outcome.nextState;
}

const atGate = () => go(start(), 'vault_trust_silent', 'crossing_talk_rules');
const atSluice = () => go(atGate(), 'causeway_open_seal');
const atChaplain = (s: State) => go(s, 'sluice_to_chapel', 'chapel_to_isolde', 'isolde_sing_lullaby');
const fromOath = ['crypt_oath_shard', 'archives_to_crypt', 'crypt_leave_respect'];
const toSanctum = ['defeated_take_shard_name', 'sanctum_to_prima'];
const hearKing = ['dais_consult_king', 'king_heard'];

test('Velen: chapter flag previews contain only facts earned on the same journey', () => {
  const second = atSluice();
  const third = go(second, 'sluice_to_barracks', 'barracks_read_aloud', 'sluice_to_scriptorium');
  const fourth = go(third, 'script_forward_abyss');
  const fifth = go(fourth, 'chasm_call_eirik_name', 'recall_to_resolution', 'defeated_proceed_sanctum');
  const route = [start(), second, third, fourth, fifth];
  assert.equal(book.chapters?.length, route.length);
  for (const [i, s] of route.entries()) {
    const c: ChapterInfo = book.chapters![i];
    assert.equal(s.currentSceneId, c.startSceneId);
    assert.deepEqual(new Set(c.devPreset?.flags), new Set(Object.keys(s.flags).filter(key => s.flags[key])));
  }
});

test('Velen I: causeway task completes once on every exit, never before the exit', () => {
  assert.equal(book.chapters?.[0].startSceneId, book.startSceneId);
  assert.doesNotMatch(JSON.stringify(start().quests), /Страж|Эйрик|плащ/);
  assert.match(go(start(), 'vault_ask_brother').quests[0].journalEntry ?? '', /плащ/);
  assert.match(go(start(), 'vault_suspect_archive').quests[0].journalEntry ?? '', /Архив/);
  assert.match(go(start(), 'vault_trust_silent').quests[0].journalEntry ?? '', /Сера/);
  const frontier = [start()];
  const destinations = new Set<string>();
  let expansions = 0;
  while (frontier.length) {
    const s = frontier.pop()!;
    assert.ok(++expansions < 5000, 'unbounded loop in the opening');
    if (!scene(s).chapterTitle.startsWith('Глава I:')) {
      assert.equal(task(s, 'causeway'), 'completed', s.currentSceneId);
      destinations.add(s.currentSceneId);
      continue;
    }
    assert.equal(task(s, 'causeway'), 'active', s.currentSceneId);
    assert.ok(visible(s).length);
    if (s.currentSceneId === 'v_gate_echo_oyvin') {
      assert.ok(!ids(s).includes('oyvin_show_seal'));
      assert.ok(!ids(inspect(s, 'oyvin-grille', false)).includes('oyvin_show_seal'));
      const free = go(inspect(s, 'oyvin-grille'), 'oyvin_show_seal');
      assert.equal(free.stats.sanity, s.stats.sanity);
      assert.ok(!free.flags.mem_apples_given);
      frontier.push(free);
    }
    for (const c of visible(s)) {
      frontier.push(go(s, c.id.slice(2)));
      if (c.skillCheck) frontier.push(go(s, '!' + c.id.slice(2)));
    }
  }
  assert.deepEqual(destinations, new Set(['v_sluice_antechamber', 'v_scriptorium_entry', 'v_scriptorium_archives']));
});

test('Velen II–III: one-time transactions, evidence, and no farming relationships', () => {
  const paid = go(atGate(), 'causeway_shout_oyvin', 'oyvin_give_apples');
  assert.match(pages(paid), /кислые-то/);
  const stand = go(paid, 'sluice_to_market');
  assert.match(pages(stand), /донышке/);
  const left = go(stand, 'market_leave');
  assert.doesNotMatch(pages(left), /кислые-то/);
  const back = go(left, 'sluice_to_market');
  assert.match(pages(back), /Дом в пузырьке уже пуст/);
  assert.deepEqual(ids(back), ids(stand));
  const b = go(atSluice(), 'sluice_to_barracks', 'barracks_read_aloud');
  assert.ok(!ids(b).includes('sluice_to_barracks'));
  const m = go(b, 'sluice_to_market', 'market_sell_memory', 'sluice_to_market', '!market_haggle', 'sluice_to_market');
  assert.deepEqual(ids(m), ['market_leave']);
  const codex = go(atSluice(), 'sluice_to_scriptorium', 'script_read_codex');
  const alternatives = [
    ['!codex_check_omission'],
    ['codex_check_omission', 'truth_stay_silent'],
    ...['forgive', 'denounce', 'use_cold'].map(k => [
      'codex_check_omission', 'truth_confront_sera', 'confess_' + k, 'archives_return_scriptorium',
    ]),
  ];
  for (const path of alternatives) {
    const next = go(codex, ...path, 'script_read_codex');
    assert.deepEqual(ids(next), ['codex_learned']);
    assert.ok(count(next, 'item-archive-sign') <= 1);
  }
  const coral = go(atSluice(), 'sluice_coral_mine');
  const descend = ['coral_to_mine_shaft', 'mine_ride_cart'];
  assert.ok(!ids(go(coral, ...descend)).includes('script_duellist_pass'));
  const through = go(inspect(coral, 'v6'), ...descend, 'script_duellist_pass', 'archives_return_scriptorium');
  assert.ok(through.flags.saw_ledger_entry);
  assert.ok(!ids(through).includes('script_duellist_pass'));
});

test('Velen: repeated failed checks, no healing and the costly last fight can end in defeat', () => {
  const almost = go(start(), 'vault_trust_silent', '!crossing_row_hard', '!causeway_stealth',
    'parapet_strike', 'sluice_coral_mine', '!coral_to_mine_shaft', 'mine_ride_cart',
    'script_deep_vaults', '!depths_to_crypt', 'crypt_leave_respect', 'approach_sentinel_fight',
    '!boss_strike_neck', 'defeated_proceed_sanctum', 'sanctum_to_prima');
  assert.equal(almost.stats.health, 5);
  const lost = go(almost, 'prima_combat');
  assert.equal(lost.stats.health, 0);
  assert.equal(lost.currentSceneId, 'v_ending_defeat_hp');
  assert.equal(lost.quests[0].status, 'active');
  assert.equal(go(almost, 'prima_sway').currentSceneId, 'v_astrolabe_dais');
});

test('Velen IV–V: oath and blade exclude one another; gong is a clue, not a second shard; five real endings', () => {
  const archive = go(atChaplain(atSluice()), 'script_read_codex', 'codex_check_omission',
    'truth_confront_sera', 'confess_forgive');
  const margin = inspect(archive, 'ledger-vance');
  assert.ok(margin.flags.read_ledger_margin && !margin.flags.saw_ledger_entry);
  const crypt = go(margin, 'archives_to_crypt', 'crypt_oath_shard', 'archives_to_crypt');
  assert.deepEqual(ids(crypt), ['crypt_leave_respect']);
  assert.equal(count(crypt, 'shard-oath'), 1);
  const bridge = go(crypt, 'crypt_leave_respect');
  assert.equal(task(bridge, 'sluice'), 'completed');
  const peaceful = go(bridge, 'chasm_call_eirik_name', 'recall_to_resolution');
  assert.equal(task(peaceful, 'sentinel'), 'completed');
  const gong = inspect(peaceful, 'sentinel-gong');
  assert.ok(gong.flags.read_sentinel_gong && !gong.flags.shard_name);
  assert.equal(count(gong, 'shard-name'), 0);
  const prima = go(gong, ...toSanctum);
  assert.equal(count(prima, 'shard-name'), 1);
  const first = go(prima, 'prima_let_sera_answer');
  assert.ok(!ids(first).includes('dais_true_return'));
  assert.ok(first.flags.sera_defied_meliora);
  const last = go(first, ...hearKing);
  assert.ok(!ids(last).includes('dais_consult_king'));
  assert.match(last.quests[0].journalEntry ?? '', /Колыбельная, Присяга и Имя/);
  const endings = ids(last).map(c => go(last, c));
  assert.deepEqual(new Set(endings.map(s => s.currentSceneId)), new Set(book.endingsList?.map(e => e.id)));
  assert.equal(new Set(endings.map(s => s.quests[0].journalEntry)).size, 5);
  for (const end of endings) {
    assert.ok(scene(end).isEnding);
    assert.equal(end.quests[0].status, 'completed');
    assert.equal(count(end, 'key-causeway-seal'), end.currentSceneId === 'v_ending_new_sentinel' ? 0 : 1);
    for (const id of ['shard-lullaby', 'shard-oath', 'shard-name']) {
      assert.equal(count(end, id), end.currentSceneId === 'v_ending_return' ? 0 : 1);
    }
    assert.doesNotMatch(pages(end), /\*\*|«[a-z]+-|Мара!/u);
  }
});

test('Velen: no unearned name on the bridge or peaceful-only options after combat', () => {
  const blind = go(atSluice(), 'sluice_to_scriptorium', 'script_forward_abyss');
  assert.ok(!ids(blind).includes('chasm_call_eirik_name'));
  assert.doesNotMatch(pages(blind), /Эйрик/);
  const combat = go(blind, 'approach_sentinel_fight', '!boss_strike_neck');
  assert.equal(combat.stats.health, 65);
  assert.ok(!ids(combat).includes('defeated_take_shard_name'));
  inspect(combat, 'sentinel-gong', false);
  const end = go(combat, 'defeated_proceed_sanctum', 'sanctum_to_prima', 'prima_sway', ...hearKing);
  assert.ok(!ids(end).includes('dais_true_return') && !ids(end).includes('dais_vance_watch'));
});

test('Velen: the ending remembers both prices and all three outcomes of the child’s scene', () => {
  const beforeOath = ['script_deep_vaults', 'depths_to_crypt'];
  const finish = [...toSanctum, 'prima_sway', ...hearKing, 'dais_true_return'];
  const letter = inspect(go(start(), 'vault_trust_silent'), 'crossing-wreck');
  const paid = atChaplain(go(letter, 'crossing_talk_rules', 'causeway_shout_oyvin', 'oyvin_give_apples'));
  const a = go(paid, ...beforeOath, ...fromOath, 'approach_sentinel_surrender', 'sacrifice_pass', ...finish);
  assert.match(pages(a), /Кислое/);
  assert.match(pages(a), /видишь её лицо/);
  assert.match(pages(a), /письмо из разбитой бригантины/);
  const meet = go(atGate(), 'causeway_explore_cloisters', 'cloisters_hear_mara');
  for (const action of ['mara_give_memory', 'mara_spare', 'mara_slay']) {
    const end = go(atChaplain(go(meet, action)), ...beforeOath, ...fromOath,
      'chasm_call_eirik_name', 'recall_to_resolution', ...finish);
    const text = pages(end);
    assert.equal(text.includes('Мара!'), action === 'mara_give_memory');
    assert.equal(text.includes('никто не отвечает'), action === 'mara_slay');
    assert.equal(text.includes('булку'), action === 'mara_spare');
    assert.match(text, /Кей\?»$/);
  }
});

test('Velen: the sealed city and the change of watch remember different people', () => {
  const before = go(atGate(), 'causeway_explore_cloisters', 'cloisters_hear_mara', 'mara_spare',
    'sluice_to_barracks', 'barracks_read_aloud', 'sluice_to_scriptorium', 'script_forward_abyss',
    'chasm_call_eirik_name', 'recall_to_resolution', ...toSanctum, 'prima_sway');
  const watch = pages(go(before, 'dais_vance_watch'));
  const seal = pages(go(before, 'ending_seal'));
  assert.match(watch, /одеяло заправь сам/);
  assert.match(seal, /девочка в галерее грызла сухарь/);
  assert.doesNotMatch(watch, /грызла сухарь/);
  assert.doesNotMatch(seal, /одеяло заправь сам/);
});
