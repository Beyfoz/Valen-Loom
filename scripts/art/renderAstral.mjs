// Rebuild the manually authored SVG plates. With no arguments, rebuild the
// Astral set; sluices and apple opt into the Velen engravings. Uses local
// Inkscape and the normal Sharp runtime. Never makes a network request.
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const temp = await mkdtemp(resolve(tmpdir(), 'vaelen-art-'));
const originals = {
  harbor: ['astral_harbor', 'astral_prologue_harbor'],
  beacon: ['astral_beacon', 'astral_beacon_ascent'],
  whale: ['astral_whale', 'astral_whale_song'],
  reef: ['astral_reef', 'astral_gates_leviathan'],
  carvings: ['astral_carvings', 'astral_beacon_dais'],
  chartroom: ['astral_chartroom', 'astral_prologue_crew'],
  common_harbor: ['astral_common_harbor', 'astral_ending_beacon'],
  balcony: ['astral_balcony', 'astral_orion_confession'],
  memory: ['astral_memory', 'astral_observatory_truth'],
  song_dawn: ['astral_song_dawn', 'astral_ending_return'],
  graveyard: ['astral_graveyard', 'astral_whale_graveyard'],
  vector_chart: ['astral_vector_chart', 'astral_admiral_final'],
  reef_chart: ['astral_spire_aligned', 'astral_spire_aligned'],
  selestia_garden: ['astral_selestia_garden', 'astral_selestia_garden'],
  lotus_arrival: ['astral_lotus_arrival', 'astral_lotus_arrival'],
  vector_ambush: ['astral_admiral_ambush', 'astral_admiral_ambush'],
  confession: ['velen_sera_confession', 'v_sera_confession'],
  song_merge: ['astral_ending_merge', 'astral_ending_merge'],
  constellations: ['astral_ending_constellations', 'astral_ending_constellations'],
  sluices: ['velen_sluices', 'v_sluice_antechamber'],
  apple: ['velen_apple', 'v_ending_return'],
  tide_lord: ['velen_tide_lord', 'v_ending_tide_lord'],
  king_echo: ['velen_king_echo', 'v_king_echo'],
  scriptorium_entry: ['velen_scriptorium_entry', 'v_scriptorium_entry'],
  cover: ['astral_cover', 'cover_astral', 'images'],
};
async function dryInk(png, seed) {
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const jitter = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const tooth = [3, 10, 31, 77].map(span => {
    const stride = Math.ceil(width / span) + 2;
    const field = new Float32Array(stride * (Math.ceil(height / span) + 2));
    for (let i = 0; i < field.length; i++) field[i] = jitter() * 2 - 1;
    return (x, y) => {
      const fx = (x % span) / span, fy = (y % span) / span;
      const i = Math.floor(y / span) * stride + Math.floor(x / span);
      return (field[i] * (1 - fx) + field[i + 1] * fx) * (1 - fy) +
        (field[i + stride] * (1 - fx) + field[i + stride + 1] * fx) * fy;
    };
  });
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i += channels) {
      const brightness = (data[i] + data[i + 1] + data[i + 2]) / 765;
      const grain = (tooth[0](x, y) * 4 + tooth[1](x, y) * 3 +
        tooth[2](x, y) * 4 + tooth[3](x, y) * 3 +
        (jitter() + jitter() - 1) * 13) * (.8 + Math.min(brightness, 1 - brightness));
      for (let k = 0; k < channels; k++) data[i + k] =
        Math.max(0, Math.min(255, Math.round(data[i + k] + grain)));
    }
  }
  return sharp(data, { raw: { width, height, channels } }).webp({ quality: 91, effort: 6 });
}

try {
  const requested = process.argv.slice(2);
  const selection = new Set(requested.length ? requested :
    Object.keys(originals).filter(key => originals[key][0].startsWith('astral_') && !originals[key][2]));
  const invalid = [...selection].filter(key => !Object.hasOwn(originals, key));
  if (invalid.length) throw new Error(`Unknown plate: ${invalid.join(', ')}. Available: ${Object.keys(originals).join(', ')}.`);
  for (const key of selection) {
    const [source, id, directory = 'scenes'] = originals[key];
    const out = process.env.PLATE_DIR || resolve(root, 'public', directory);
    await mkdir(out, { recursive: true });
    const png = resolve(temp, id + '.png');
    execFileSync('inkscape', [resolve(root, `artwork/${source}.svg`),
      `--export-filename=${png}`], {
      env: { ...process.env, XDG_CONFIG_HOME: temp }, stdio: 'pipe',
    });
    const image = await dryInk(png, 902 + id.length * 71);
    await image.toFile(resolve(out, id + '.webp'));
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
