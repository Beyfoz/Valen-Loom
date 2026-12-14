import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, useItemDirectly } from '../src/engine/gameEngine';
import { WORLDS } from '../src/worlds';

test('contextual lantern never spends a charge without a real effect', () => {
  const world = WORLDS.vaelen;
  const full = { ...createInitialState(world), currentSceneId: 'v_causeway_entrance' };
  const id = 'relic-lantern';
  const initial = full.inventory.find(item => item.id === id);
  assert.ok(initial && initial.charges);
  const unused = useItemDirectly(world, id, full);
  assert.equal(unused.nextState, full);
  assert.match(unused.notification, /Заряд сохранён/);
  const hurt = { ...full, stats: { ...full.stats, sanity: full.stats.maxSanity - 6 } };
  const used = useItemDirectly(world, id, hurt).nextState;
  assert.equal(used.stats.sanity, full.stats.maxSanity);
  assert.equal(used.inventory.find(item => item.id === id)?.charges, initial.charges - 1);
});
