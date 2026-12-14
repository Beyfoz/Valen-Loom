// Rebuild the manually authored Astral scene plates. Uses local Inkscape
// and the normal project Sharp runtime. Never makes a network request.
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const temp = await mkdtemp(resolve(tmpdir(), 'vaelen-art-'));
const scenes = {
  harbor: 'astral_prologue_harbor',
  beacon: 'astral_beacon_ascent',
  whale: 'astral_whale_song',
};
try {
  const out = resolve(root, 'public/scenes');
  await mkdir(out, { recursive: true });
  for (const [source, id] of Object.entries(scenes)) {
    const png = resolve(temp, id + '.png');
    execFileSync('inkscape', [resolve(root, `artwork/astral_${source}.svg`),
      `--export-filename=${png}`], {
      env: { ...process.env, XDG_CONFIG_HOME: temp }, stdio: 'pipe',
    });
    await sharp(png).webp({ quality: 90, effort: 6 }).toFile(resolve(out, id + '.webp'));
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
