import test from 'node:test';
import assert from 'node:assert/strict';
import { getReadySceneIds, getSceneArtUrl, hasReadySceneArt, setReadySceneVersions } from '../src/services/sceneArtManifest';
import { WORLDS } from '../src/worlds';

test('same-location scene shares the original versioned plate, without another registered image', () => {
  const versions = new Map<string, number>([['vesp_workshop_scene', 4], ['astral_gates_leviathan', 2]]);
  setReadySceneVersions(versions);
  const bench = WORLDS.vespera.scenes.vesp_corpse_clues;
  const prism = WORLDS.astral.scenes.astral_leviathan_prism;
  assert.equal(getSceneArtUrl(bench, WORLDS.vespera), '/scenes/vesp_workshop_scene.webp?v=4');
  assert.equal(getSceneArtUrl(prism, WORLDS.astral), '/scenes/astral_gates_leviathan.webp?v=2');
  assert.equal(hasReadySceneArt(bench.id), true);
  assert.deepEqual([...getReadySceneIds()], [...versions.keys()]);
  setReadySceneVersions(new Map());
  assert.equal(getSceneArtUrl(bench, WORLDS.vespera), bench.localImage);
  assert.equal(hasReadySceneArt(prism.id), false);
  assert.equal(hasReadySceneArt('constructor'), false);
});
