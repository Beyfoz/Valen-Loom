import type { WorldModule } from '../types';

export const SAVE_FILE_LIMIT = 4 * 1024 * 1024;
type Dict = Record<string, unknown>;
export const isSaveObject = (value: unknown): value is Dict =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const str = (v: unknown): v is string => typeof v === 'string';
const key = (v: unknown): v is string => str(v) && v.length > 0;
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const opt = (v: unknown, check: (v: unknown) => boolean) => v === undefined || check(v);
const list = (v: unknown, check: (v: unknown) => boolean) => Array.isArray(v) && v.every(check);
const record = (v: unknown, check: (v: unknown) => boolean) =>
  isSaveObject(v) && Object.values(v).every(check);
const stat = (v: unknown) => isSaveObject(v) && ['health', 'maxHealth', 'sanity', 'maxSanity']
  .every(name => opt(v[name], num));
const attr = (v: unknown) => isSaveObject(v) && ['strength', 'intellect', 'perception', 'charisma']
  .every(name => opt(v[name], num));
const status = (v: unknown) => v === 'active' || v === 'completed' || v === 'failed';
const quest = (v: unknown) => isSaveObject(v) && key(v.id) && str(v.title) &&
  str(v.objective) && str(v.journalEntry) && status(v.status) &&
  list(v.subQuests, sub => isSaveObject(sub) && key(sub.id) && str(sub.text) && status(sub.status));
const item = (v: unknown) => isSaveObject(v) && key(v.id) && str(v.name) &&
  str(v.description) && str(v.loreNote) && num(v.quantity) && v.quantity > 0 &&
  ['Relic', 'Weapon', 'Key', 'Consumable', 'Document', 'Curio'].includes(String(v.category)) &&
  opt(v.useAction, action => isSaveObject(action) && str(action.label) && str(action.description) &&
    opt(action.applicableInScenes, scenes => list(scenes, key)));
const inventory = (v: unknown) => list(v, item);
const quests = (v: unknown) => list(v, quest);
const flags = (v: unknown) => record(v, value => typeof value === 'boolean');
const hotspots = (v: unknown) => record(v, value =>
  ['uninspected', 'inspected', 'found', 'failed'].includes(String(value)));
const count = (v: unknown) => num(v) && Number.isInteger(v) && v >= 0;
const events = (v: unknown) => list(v, e => isSaveObject(e) && key(e.id) &&
  str(e.title) && str(e.timestamp) && str(e.icon) && opt(e.details, str));
const keys = (v: unknown) => list(v, key);
const dice = (v: unknown) => record(v, d => num(d) && Number.isInteger(d) && d >= 1 && d <= 20);

export function validateSavePayload(raw: unknown, world: WorldModule, current: number): asserts raw is Dict {
  if (!isSaveObject(raw) ||
    !opt(raw.schemaVersion, v => count(v) && Number(v) >= 1 && Number(v) <= current) ||
    !opt(raw.worldId, v => v === world.id) ||
    !key(raw.currentSceneId) || !Object.hasOwn(world.scenes, raw.currentSceneId)) {
    throw new Error('Unsupported save version, world or scene');
  }
  const snapshots = (v: unknown) => record(v, snapshot => isSaveObject(snapshot) &&
    key(snapshot.sceneId) && Object.hasOwn(world.scenes, snapshot.sceneId) &&
    stat(snapshot.stats) && attr(snapshot.attributes) && num(snapshot.companionRelationship) &&
    inventory(snapshot.inventory) && quests(snapshot.quests) && flags(snapshot.flags) &&
    hotspots(snapshot.hotspotsStatus) && count(snapshot.historyLength) &&
    count(snapshot.chronicleLogLength) && opt(snapshot.timestamp, num) &&
    opt(snapshot.eventLog, events) && opt(snapshot.notifiedCodexEntryIds, keys) &&
    opt(snapshot.readCodexEntryIds, keys));
  const fields: Record<string, (v: unknown) => boolean> = {
    stats: stat, attributes: attr, companionRelationship: num, inventory, quests, flags,
    hotspotsStatus: hotspots, choiceRolls: dice, savedAt: num, chapterSnapshots: snapshots,
    history: v => list(v, key), unlockedEndings: v => list(v, key),
    unlockedCGs: v => list(v, key), notifiedCodexEntryIds: v => list(v, key),
    readCodexEntryIds: v => list(v, key),
    chronicleLog: v => list(v, entry => isSaveObject(entry) && key(entry.sceneId) &&
      opt(entry.chapterTitle, str) && opt(entry.location, str) && opt(entry.choiceText, str) &&
      opt(entry.timestamp, str) && opt(entry.companionChange,
        c => isSaveObject(c) && str(c.companionName) && num(c.delta))),
    eventLog: events, newGamePlusRelicId: key,
  };
  for (const [field, check] of Object.entries(fields)) {
    if (!opt(raw[field], check)) throw new Error('Invalid save field: ' + field);
  }
}
