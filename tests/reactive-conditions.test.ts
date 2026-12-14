import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../src/engine/gameEngine';
import { getReactivePageBlock, isReactivePageActive } from '../src/engine/pages';
import { WORLDS } from '../src/worlds';
import type { ReactivePage } from '../src/types';

test('the Story Lab diagnosis uses the same conditions as the reading screen', () => {
  const state = createInitialState(WORLDS.vaelen);
  const page = (rule: Partial<ReactivePage>): ReactivePage => ({ text: 'Тестовая реплика', ...rule });
  const cases: { rule: ReactivePage; kind?: string }[] = [
    { rule: page({}) },
    { rule: page({ requiredFlags: ['test_missing'] }), kind: 'requiredFlag' },
    { rule: page({ anyFlags: ['test_a', 'test_b'] }), kind: 'anyFlag' },
    { rule: page({ forbiddenFlags: ['test_forbidden'] }), kind: 'forbiddenFlag' },
    { rule: page({ hasItem: 'test_missing' }), kind: 'item' },
    { rule: page({ hasItemsAll: ['relic-lantern', 'test_missing'] }), kind: 'item' },
    { rule: page({ minRelationship: 1 }), kind: 'minRelationship' },
    { rule: page({ maxRelationship: -1 }), kind: 'maxRelationship' },
    { rule: page({ hasItem: 'relic-lantern', minRelationship: 0 }) },
  ];
  state.flags.test_forbidden = true;
  for (const { rule, kind } of cases) {
    assert.equal(getReactivePageBlock(rule, state)?.kind, kind);
    assert.equal(isReactivePageActive(rule, state), kind === undefined);
  }
  assert.deepEqual(getReactivePageBlock(page({ requiredFlags: ['test_first', 'test_second'] }), state),
    { kind: 'requiredFlag', id: 'test_first' });
});
