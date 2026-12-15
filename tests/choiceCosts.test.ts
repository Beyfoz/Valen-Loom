import test from 'node:test';
import assert from 'node:assert/strict';
import { getChoiceCosts } from '../src/ui/choiceCosts';
import { WORLDS } from '../src/worlds';

const choices = Object.values(WORLDS.vaelen.scenes).flatMap(scene => scene.choices);
const ask = choices.find(c => c.id === 'c_vault_ask_brother')!;
const fight = choices.find(c => c.id === 'c_boss_strike_neck')!;

test('the first price names sanity, not just an eye icon or −3', () => {
  const snapshot = structuredClone(ask);
  assert.deepEqual(getChoiceCosts(ask), [{ stat: 'sanity', label: '−3 рассудка' }]);
  assert.deepEqual(ask, snapshot);
  assert.deepEqual(getChoiceCosts({ ...ask, effect: { healthDelta: 0, sanityDelta: 5 } }), []);
});

test('both resources and overrides are visible without revealing hidden branch-only costs', () => {
  assert.deepEqual(getChoiceCosts(fight), [
    { stat: 'health', label: '−25 здоровья при успехе, −35 при провале' },
    { stat: 'sanity', label: '−10 рассудка' },
  ]);
  assert.deepEqual(getChoiceCosts({ ...fight, effect: undefined }), []);
});
