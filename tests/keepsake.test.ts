import test from 'node:test';
import assert from 'node:assert/strict';
import { applyChoice, createInitialState, inspectSceneHotspot, rollbackToChapterSnapshot } from '../src/engine/gameEngine';
import { useGameStore } from '../src/store/gameStore';
import { WORLDS } from '../src/worlds';
import type { Item } from '../src/types';

const world = WORLDS.vespera;
const id = 'relic-whistle';
const pickup = Object.values(world.scenes).flatMap(scene => scene.choices ?? [])
  .find(choice => choice.id === 'c_take_whistle_catacombs')!;
const whistle = pickup.effect!.itemsAdded!.find(item => item.id === id)!;

test('regaining an inherited non-consumable through a choice leaves one keepsake and does not recharge it', () => {
  const prior = { ...whistle, quantity: 2, charges: 0 };
  const state = createInitialState(world);
  state.inventory.push(prior);
  state.newGamePlusRelicId = id;
  const { nextState, outcomeSummary } = applyChoice(world, pickup, state);
  assert.equal(nextState.flags.has_whistle, true);
  assert.equal(nextState.currentSceneId, pickup.targetSceneId);
  assert.deepEqual(nextState.inventory.find(item => item.id === id), { ...prior, quantity: 1 });
  assert.equal(outcomeSummary.itemsAcquired.some(item => item.id === id), false);
  assert.equal(prior.quantity, 2, 'input inventory must not be mutated');
});

test('one-time inspection does not duplicate an inherited object but still collects the clue', () => {
  const prior = { ...whistle, quantity: 1, charges: 0 };
  const state = createInitialState(world);
  state.inventory.push(prior);
  state.newGamePlusRelicId = id;
  const hotspot = { id: 'check-keepsake-test', name: 'Пробный осмотр', description: 'Проверка', position: { x: 50, y: 50 },
    rewardFlag: 'test_read', rewardItem: whistle, foundText: 'Готово' };
  const result = inspectSceneHotspot(hotspot, state);
  assert.equal(result.success, true);
  assert.equal(result.nextState.flags.test_read, true);
  assert.equal(result.nextState.hotspotsStatus[hotspot.id], 'found');
  assert.deepEqual(result.nextState.inventory.find(item => item.id === id), prior);
});

test('regular acquisitions and consumable stacks are unchanged', () => {
  const state = createInitialState(world);
  state.inventory.push({ ...whistle, quantity: 1 });
  const result = applyChoice(world, pickup, state);
  assert.equal(result.nextState.inventory.find(item => item.id === id)?.quantity, 2);
  const stack: Item = { ...whistle, category: 'Consumable', quantity: 1 };
  state.inventory = [stack];
  state.newGamePlusRelicId = id;
  const inspected = inspectSceneHotspot({ id: 'test-stack', name: 'Расходник', description: 'Проверка', position: { x: 50, y: 50 },
    rewardItem: { ...stack, quantity: 2 }, foundText: 'Готово' }, state);
  assert.equal(inspected.nextState.inventory.find(item => item.id === id)?.quantity, 3);
});

test('new cycle and its first chapter checkpoint retain the same one inherited non-starter item', () => {
  const prior = createInitialState(world);
  prior.inventory.push({ ...whistle, quantity: 3, charges: 0, maxCharges: 2 });
  prior.unlockedEndings = ['vesp_ending_justice'];
  useGameStore.setState({ worldId: world.id, state: prior });
  useGameStore.getState().startNewGamePlus(id);
  const fresh = useGameStore.getState().state;
  assert.equal(fresh.newGamePlusRelicId, id);
  assert.deepEqual(fresh.unlockedEndings, ['vesp_ending_justice']);
  assert.equal(fresh.inventory.find(item => item.id === id)?.quantity, 1);
  assert.equal(fresh.inventory.find(item => item.id === id)?.charges, 2);
  const rollback = rollbackToChapterSnapshot(world, world.chapters![0].id, fresh);
  assert.equal(rollback.success, true);
  assert.deepEqual(rollback.nextState.inventory.find(item => item.id === id), fresh.inventory.find(item => item.id === id));
});
