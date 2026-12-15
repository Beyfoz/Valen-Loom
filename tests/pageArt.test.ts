import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getPageArt, PAGE_ART, type PageArt, type PageArtMap } from '../src/data/pageArt';
import { createInitialState } from '../src/engine/gameEngine';
import { getScenePages, parseSpeakerTag, splitTextIntoSentences } from '../src/engine/pages';
import { WORLDS } from '../src/worlds';
import { validatePageArt } from '../scripts/pageArtValidation';

const world = WORLDS.vespera;
const source = world.scenes.vesp_workshop_scene;
const frame: PageArt = {
  src: '/story-art/vespera-league-badge.webp',
  alt: 'Значок на пальто.',
  cue: 'На воротнике',
};

test('page art: inactive inserts, equal lines and equal insertion positions retain authored slots', () => {
  const state = createInitialState(world);
  const scene = {
    ...source, narrative: ['На воротнике', 'На воротнике'],
    reactivePages: [
      { text: 'На воротнике', at: 0, requiredFlags: ['test_seen'] },
      { text: 'На воротнике', at: 0 },
      { text: 'На воротнике', at: 0 },
      { text: 'На воротнике', forbiddenFlags: ['test_seen'] },
    ],
  };
  const registry: PageArtMap = { [scene.id]: { r1: frame, n1: frame } };
  const current = () => getScenePages(scene, state);
  const seen = () => current().filter(p => getPageArt(scene.id, p.sourceKey, p.text, p.text, registry))
    .map(p => p.sourceKey);
  assert.deepEqual(current().map(p => p.sourceKey), ['r2', 'r1', 'n0', 'n1', 'r3']);
  assert.deepEqual(seen(), ['r1', 'n1']);
  state.flags.test_seen = true;
  assert.deepEqual(current().map(p => p.sourceKey), ['r2', 'r1', 'r0', 'n0', 'n1']);
  assert.deepEqual(seen(), ['r1', 'n1']);
  assert.equal(getScenePages(undefined, state)[0].sourceKey, undefined);
});

test('page art: a later reveal stays hidden before its chunk, cue and complete typed word', () => {
  const chunks = splitTextIntoSentences('Подоконник мокрый. На воротнике блеснула стрелка.', 31);
  assert.equal(chunks.length, 2);
  const registry: PageArtMap = { scene: { n0: frame } };
  const show = (chunk: number, visible: string) => getPageArt('scene', 'n0', chunks[chunk], visible, registry);
  assert.equal(show(0, chunks[0]), undefined);
  assert.equal(show(1, 'На воротник'), undefined);
  assert.equal(show(1, 'Уже видно? На воротнике'), undefined);
  assert.equal(show(1, 'На воротнике'), frame);
  assert.equal(show(1, chunks[1]), frame);
  assert.equal(getPageArt('elsewhere', 'n0', chunks[1], chunks[1], registry), undefined);
  assert.equal(getPageArt('scene', undefined, chunks[1], chunks[1], registry), undefined);
});

test('page art: the approved pin appears at the gesture, stays through the answer and is not a CG', () => {
  const state = createInitialState(world);
  const snapshot = structuredClone(state);
  const pages = getScenePages(source, state);
  const shots = pages.map(page => getPageArt(source.id, page.sourceKey, page.text, ''));
  const pin = frame.src;
  const gesture = pages.findIndex(page => page.text.includes('Вивьен подносит палец'));
  const answer = pages.findIndex(page => page.text.includes('Мы из Лиги Свободных Стрелок'));
  assert(gesture > 0);
  assert.equal(answer, gesture + 1);
  assert.deepEqual(shots.flatMap((shot, i) => shot?.src === pin ? [i] : []), [gesture, answer]);
  assert(!JSON.stringify(world).includes(pin), 'Must not appear in neighbour art, inventory or gallery.');
  assert.deepEqual(state, snapshot);
});

test('page art: all published cues resolve in final worlds and reference real WebP files', () => {
  const worlds = Object.values(WORLDS);
  assert.deepEqual(validatePageArt(worlds), []);
  for (const [id, map] of Object.entries(PAGE_ART)) {
    const scene = worlds.find(w => w.scenes[id])!.scenes[id];
    for (const [key, art] of Object.entries(map)) {
      assert(art);
      const index = Number(key.slice(1));
      const raw = key.startsWith('n') ? scene.narrative[index] : scene.reactivePages![index].text;
      assert(parseSpeakerTag(raw).text.includes(art.cue));
      const file = readFileSync(new URL('../public' + art.src, import.meta.url));
      assert.equal(file.toString('ascii', 0, 4), 'RIFF');
      assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('page art: stale slots/cues, bad files, blank descriptions and ambiguous scenes fail validation', () => {
  const id = source.id;
  const errors = validatePageArt([world], {
    missing: { n0: frame },
    [id]: {
      n999: frame,
      n0: { ...frame, cue: 'уже переписано', alt: '  ', src: '/story-art/absent.webp' },
    },
  });
  assert.equal(errors.length, 5);
  assert(errors.every(e => e.code === 'page-art' && e.level === 'error'));
  assert.equal(validatePageArt([world, world], { [id]: { n0: frame } }).length, 1);
});
