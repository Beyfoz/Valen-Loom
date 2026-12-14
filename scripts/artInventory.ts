// Run from the repository root: node --import tsx scripts/artInventory.ts [--check]
// Deliberately walks the merged story packs, not the superseded source entries.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { WORLD_LIST } from '../src/worlds';
import { ITEM_ILLUSTRATIONS } from '../src/ui/itemIllustrations';

const inventoryPath = 'docs/art/INVENTORY.json';
const digest = (data: Buffer) => createHash('sha256').update(data).digest('hex');
const manifest = JSON.parse(readFileSync('public/scenes/manifest.json', 'utf8'));
const records = manifest.scenes ?? manifest;
const ready = new Set<string>(Array.isArray(records) ? records : Object.keys(records));
const firstPlates = new Set([
  'v_prologue_salt_vault', 'v_prologue_crossing', 'v_causeway_entrance',
  'v_gate_echo_oyvin', 'v_cloister_mara', 'v_abyssal_chasm', 'v_astrolabe_dais',
  'vesp_workshop_scene', 'vesp_inquisitor_chamber', 'vesp_cathedral_dais',
  'astral_prologue_harbor', 'astral_gates_leviathan', 'astral_beacon_dais',
]);
const issues: string[] = [];
const sceneIds = new Set<string>();
const worlds = WORLD_LIST.map(world => {
  const scenes = Object.values(world.scenes).map(scene => {
    sceneIds.add(scene.id);
    const plate = scene.localImage || world.coverImage;
    if (!plate || !existsSync('public' + plate)) issues.push('Missing plate: ' + scene.id);
    const path = '/scenes/' + scene.id + '.webp';
    const available = ready.has(scene.id) && existsSync('public' + path);
    if (ready.has(scene.id) && !available) issues.push('Manifest has no file: ' + path);
    const cg = scene.cgIllustration?.url;
    if (cg?.startsWith('/') && !existsSync('public' + cg)) issues.push('Missing gallery image: ' + scene.id);
    return {
      id: scene.id, location: scene.location, fallback: plate, cg,
      dedicated: available ? path : null,
      priority: firstPlates.has(scene.id) ? 'first' : scene.isEnding ? 'ending' : 'sequence',
    };
  });
  return { id: world.id, start: world.startSceneId, cover: world.coverImage, sceneCount: scenes.length, scenes };
});

for (const key of ready) if (!sceneIds.has(key)) issues.push('Unused manifest entry: ' + key);
const plates = readdirSync('public/images').filter(f => f.endsWith('.webp')).sort().map(file => {
  const name = '/images/' + file;
  const bytes = readFileSync('public' + name);
  const twin = 'src/assets' + name;
  return { file: name, bytes: bytes.length, sha256: digest(bytes),
    mirror: existsSync(twin) && digest(readFileSync(twin)) === digest(bytes) ? twin : null,
    referencedAsFallback: worlds.flatMap(w => w.scenes).filter(s => s.fallback === name).length,
  };
});
const pages = worlds.flatMap(w => w.scenes);
const summary = {
  scenes: pages.length, readyFiles: pages.filter(s => s.dedicated).length,
  uniqueFallbacks: new Set(pages.map(s => s.fallback)).size,
  rasterFiles: plates.length, rasterBytes: plates.reduce((n, p) => n + p.bytes, 0),
  cgScenes: pages.filter(s => s.cg).length, reusedCg: pages.filter(s => s.cg && s.cg === s.fallback).length,
};
const contents = JSON.stringify({ summary, plates, worlds, vectorItemKeys: Object.keys(ITEM_ILLUSTRATIONS).sort(), issues }, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(inventoryPath, 'utf8') !== contents) issues.push('Inventory changed; regenerate and review.');
} else writeFileSync(inventoryPath, contents);
console.log(summary);
if (issues.length) { console.error(issues.join('\n')); process.exitCode = 1; }
