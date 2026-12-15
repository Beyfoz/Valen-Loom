import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_ART, type PageArtMap } from '../src/data/pageArt';
import { parseSpeakerTag, splitTextIntoSentences } from '../src/engine/pages';
import type { WorldModule } from '../src/types';
import type { Diagnostic } from './storyDefinitions';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));

/** Check the final merged scenes, not just the prose patches. A silent mismatch
 * would show the wrong clue or no clue at all on a perfectly playable route. */
export function validatePageArt(worlds: WorldModule[], registry: PageArtMap = PAGE_ART): Diagnostic[] {
  const issues: Diagnostic[] = [];
  const fail = (source: string, message: string) =>
    issues.push({ level: 'error', code: 'page-art', source, message });

  for (const [id, map] of Object.entries(registry)) {
    const matches = worlds.filter(world => Object.hasOwn(world.scenes, id));
    if (matches.length !== 1) {
      fail(id, 'Кадр должен принадлежать ровно одной сцене');
      continue;
    }
    const scene = matches[0].scenes[id];
    for (const [key, frame] of Object.entries(map)) {
      const source = id + '/' + key;
      if (!frame) {
        fail(source, 'Пустая запись кадра');
        continue;
      }
      const slot = /^([nr])(0|[1-9]\d*)$/.exec(key);
      const raw = slot && (slot[1] === 'n'
        ? scene.narrative[Number(slot[2])]
        : scene.reactivePages?.[Number(slot[2])]?.text);
      if (!raw) fail(source, 'Нет исходной реплики');
      else {
        const chunks = splitTextIntoSentences(parseSpeakerTag(raw).text);
        if (!frame.cue.trim() || chunks.filter(c => c.includes(frame.cue)).length !== 1) {
          fail(source, 'Фрагмент должен указывать ровно на одну страницу: ' + frame.cue);
        }
      }
      if (!frame.alt.trim()) fail(source, 'Нет описания кадра');
      const path = join(publicDir, frame.src);
      if (!/^\/story-art\/[a-zA-Z0-9_-]+\.webp$/.test(frame.src)
          || !existsSync(path) || !statSync(path).isFile() || !statSync(path).size) {
        fail(source, 'Нет локального WebP: ' + frame.src);
      }
    }
  }
  return issues;
}
