import type { GameSaveState, SceneChoice, SceneHotspot, SkillCheck } from '../types';

export interface CommittedCheck extends SkillCheck {
  roll: number;
  replayed: boolean;
}

// One raw d20 per check per playthrough. Rolling back a chapter restores its
// resources/flags, not a new random seed. A new playthrough starts with no rolls.
function readRoll(state: GameSaveState, key: string): number | undefined {
  const value = state.choiceRolls?.[key];
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 20
    ? value : undefined;
}

function recordRoll(state: GameSaveState, key: string, value: number): GameSaveState {
  if (readRoll(state, key) !== undefined) return state;
  if (!Number.isInteger(value) || value < 1 || value > 20) throw new RangeError('d20: 1..20');
  return { ...state, choiceRolls: { ...state.choiceRolls, [key]: value } };
}

export function getChoiceRoll(state: GameSaveState, choice: SceneChoice): number | undefined {
  return readRoll(state, state.currentSceneId + '::' + choice.id);
}

export function recordChoiceRoll(state: GameSaveState, choice: SceneChoice, roll: number): GameSaveState {
  if (!choice.skillCheck) return state;
  return recordRoll(state, state.currentSceneId + '::' + choice.id, roll);
}

export function commitHotspotRoll(state: GameSaveState, spot: SceneHotspot, forcedRoll?: number) {
  const key = state.currentSceneId + '::spot:' + spot.id;
  const roll = readRoll(state, key) ?? forcedRoll ?? (Math.floor(Math.random() * 20) + 1);
  return { state: recordRoll(state, key, roll), roll };
}

/**
 * Restoring the automatic backup, or loading JSON exported earlier on this
 * very run, must not give a new roll. The initial chapter snapshot is created
 * once and its timestamp survives rewind; don't pool dice between worlds,
 * unrelated saves, or legacy saves that lack a reliable run marker.
 */
export function carryRunRolls(current: GameSaveState, loaded: GameSaveState, initialChapterId?: string): GameSaveState {
  if (current.worldId !== loaded.worldId || !current.choiceRolls || !initialChapterId) return loaded;
  const earlier = current.chapterSnapshots?.[initialChapterId];
  const later = loaded.chapterSnapshots?.[initialChapterId];
  if (!earlier?.timestamp || earlier.timestamp !== later?.timestamp || earlier.sceneId !== later.sceneId) return loaded;
  return { ...loaded, choiceRolls: { ...loaded.choiceRolls, ...current.choiceRolls } };
}
