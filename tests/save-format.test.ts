import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState, migrateSaveState, importSaveFromJson, writeSaveSlot,
  loadSaveSlot, getSaveIssue, archiveUnreadableSave, SAVE_STORAGE_KEY_PREFIX, rollbackToChapterSnapshot,
} from '../src/engine/gameEngine';
import { WORLDS } from '../src/worlds';

test('current format round-trips real worlds, snapshots and saved rolls', () => {
  for (const world of Object.values(WORLDS)) {
    const state = { ...createInitialState(world), choiceRolls: { sample: 7 }, flags: { read: true } };
    assert.deepEqual(importSaveFromJson(JSON.stringify(state)), state);
  }
});

test('legacy saves preserve the scene and fill absent fields', () => {
  const world = WORLDS.vaelen;
  const raw = { schemaVersion: 2, worldId: world.id, currentSceneId: world.startSceneId,
    stats: { health: 69 }, savedAt: 123 };
  const migrated = migrateSaveState(raw, world);
  assert.equal(migrated.schemaVersion, 3);
  assert.equal(migrated.stats.health, 69);
  assert.equal(migrated.currentSceneId, world.startSceneId);
  assert.deepEqual(migrated.history, [world.startSceneId]);
  assert.equal(migrated.savedAt, 123);
});

test('invalid / unsupported formats are refused instead of being reset silently', () => {
  const valid = createInitialState(WORLDS.vaelen);
  for (const input of [
    '{', JSON.stringify(null), JSON.stringify({ ...valid, schemaVersion: 99 }),
    JSON.stringify({ ...valid, worldId: 'absent' }),
    JSON.stringify({ ...valid, currentSceneId: 'absent' }),
    JSON.stringify({ ...valid, inventory: [null] }),
    JSON.stringify({ ...valid, choiceRolls: { a: 21 } }),
  ]) assert.equal(importSaveFromJson(input), null);
});

test('a later write from another tab remains intact; broken data can be archived', () => {
  const storage = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  const a = createInitialState(WORLDS.vaelen);
  writeSaveSlot(a);
  const aKey = SAVE_STORAGE_KEY_PREFIX + a.worldId;
  storage.set(aKey, JSON.stringify({ ...a, savedAt: 5555 }));
  writeSaveSlot(a);
  assert.equal(getSaveIssue(a.worldId), 'conflict');
  assert.equal(JSON.parse(storage.get(aKey)!).savedAt, 5555);
  const b = createInitialState(WORLDS.vespera);
  const bKey = SAVE_STORAGE_KEY_PREFIX + b.worldId;
  storage.set(bKey, '{old damaged file');
  assert.equal(loadSaveSlot(b.worldId), null);
  writeSaveSlot(b);
  assert.equal(storage.get(bKey), '{old damaged file');
  assert.equal(getSaveIssue(b.worldId), 'invalid');
  assert.equal(archiveUnreadableSave(b), true);
  assert.ok([...storage.entries()].some(([key, val]) =>
    key.startsWith('vaelen_loom_recovery_vespera_') && val === '{old damaged file'));
  assert.equal(loadSaveSlot(b.worldId)?.currentSceneId, b.currentSceneId);
});

test('chapter rewind restores knowledge and history but keeps committed dice and gallery', () => {
  const world = WORLDS.vaelen;
  const state = createInitialState(world);
  const chapterId = Object.keys(state.chapterSnapshots!)[0];
  const later = { ...state, eventLog: [{ id: 'later', timestamp: '', icon: 'info' as const, title: 'After' }],
    notifiedCodexEntryIds: ['later'], readCodexEntryIds: ['later'],
    unlockedCGs: ['gallery'], choiceRolls: { then: 17 } };
  const result = rollbackToChapterSnapshot(world, chapterId, later);
  assert.equal(result.success, true);
  assert.deepEqual(result.nextState.readCodexEntryIds, []);
  assert.deepEqual(result.nextState.notifiedCodexEntryIds, []);
  assert.deepEqual(result.nextState.eventLog, []);
  assert.deepEqual(result.nextState.choiceRolls, { then: 17 });
  assert.deepEqual(result.nextState.unlockedCGs, ['gallery']);
});
